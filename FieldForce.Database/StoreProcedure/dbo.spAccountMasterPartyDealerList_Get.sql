IF OBJECT_ID('dbo.spAccountMasterPartyDealerList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAccountMasterPartyDealerList_Get];
GO

--exec spAccountMasterList_Get 43266,0,''
CREATE PROCEDURE [dbo].[spAccountMasterPartyDealerList_Get]
(
	@pAccountMasterId NUMERIC(18,0) = 0
   ,@pUserId NUMERIC(18,0) = 0
   ,@pParameterString VARCHAR(1000) = '' --PartyDealer:Party,Visit:Party,Order:Party,Order:Distributor
   ,@pPageNo NUMERIC(18,0) = 0
   ,@pmultiplyFigure int = 10
   ,@pSourceFormId BIGINT = 0
-- with encryption    
)
AS  
BEGIN  

 SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
  
	SET NOCOUNT ON

	IF @pUserId > 0 
	BEGIN

		IF NOT EXISTS (SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE UserID = @pUserId)
		BEGIN

			RAISERROR('Invalid/Inactive User',16,1);

		END

	END
		
    DECLARE @CommansearchWhere VARCHAR(500) = ''
    DECLARE @SearchWhere NVARCHAR(MAX) = ''

    IF (ISNULL(@pParameterString, '') <> '')
    BEGIN
    
        SELECT @CommansearchWhere = Replace(ISNULL(MAX(Parameter),''),'AM.AccountName', '')
        FROM RptFC_SplitParameterString(@pParameterString)
        WHERE Parameter LIKE  'AM.AccountName%' 
		      
	END

	IF ISNULL(@CommansearchWhere,'') <> ''
    BEGIN
        SET @SearchWhere = '
            AND (
                ISNULL(AM.AccountName,'''') ' + @CommansearchWhere + '
                OR ISNULL(CTM.CategoryName,'''') ' + @CommansearchWhere + '
                OR ISNULL(CONCAT(CT.CityName, '','', SM.StateName, '','', CM.CountryName),'''') ' + @CommansearchWhere + '
                OR ISNULL(AM.PhoneNo,'''') ' + @CommansearchWhere + '
                OR ISNULL(AM.Email,'''') ' + @CommansearchWhere + '
            )'
    END

	DECLARE @startNo numeric(18, 0) = 0,
	@endNo numeric(18, 0) = 0

	IF ( @pPageNo > 0 )
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @pmultiplyFigure) + 1)
		SET @endNo = (@pPageNo * @pmultiplyFigure)

	END


    Declare @SqlQuery nvarchar(max)
	Set @SqlQuery='	
	CREATE TABLE #TempTeamUser
	(
		UserId INT
		,ReportingToId INT
		,DesignationName VARCHAR(50)
		,Level INT
	)
		
	INSERT INTO #TempTeamUser
	EXEC ETSSP_GetTopToBottomHierarchyWiseUserList '+ Convert(varchar(20),@pUserId) +'

	;WITH VisitInfo AS
    (
        SELECT 
            V.AccountMasterId,
            MAX(V.CreateDateTime) AS LastVisitDatetime,
            (SELECT TOP 1 V2.NextVisitDateTime 
             FROM tblVisit V2 
             WHERE V2.AccountMasterId = V.AccountMasterId 
               AND ISNULL(V2.DeleteBy, 0) = 0
             ORDER BY V2.NextVisitDateTime DESC) AS NextVisitDatetime
        FROM tblVisit V WITH (NOLOCK)
        WHERE ISNULL(V.DeleteBy, 0) = 0
        GROUP BY V.AccountMasterId
    )

	SELECT *
	FROM 
	(
		SELECT
			ROW_NUMBER() OVER (ORDER BY AM.AccountName) AS Row,
				AM.AccountMasterId,			 
				CTM.CategoryName,
				UPPER(AM.AccountName) AS AccountName,			 
				CT.CityName + '', '' + SM.StateName + '', '' + CM.CountryName AS CityName,
				AM.PhoneNo,
				LOWER(AM.Email) as Email,
				AM.ContactPersonName,
				AM.CityId,
				0 AS AllowOrder,
				0 AS AllowInquiry,
				0 AS Rating,
				VIS.LastVisitDatetime,
				VIS.NextVisitDatetime
		FROM tblAccountMaster AM 
		INNER JOIN tblCategoryMaster CTM  With (Nolock) 
		ON AM.CategoryMasterId=CTM.CategoryMasterId	
		AND ('+ Convert(varchar(20),@pAccountMasterId) +' = 0 OR AM.AccountMasterId = '+ Convert(varchar(20),@pAccountMasterId) +')
		AND ISNULL(AM.Deleteby, 0) = 0
		LEFT JOIN tblUsers UM 
		ON AM.HandledByUserId=UM.UserId
		LEFT JOIN tblCityMaster CT WITH (NOLOCK) 
		ON CT.CityId = AM.CityId
		LEFT JOIN tblStateMaster SM WITH (NOLOCK) 
		ON CT.StateID = SM.StateID
		LEFT JOIN tblCountryMaster CM WITH (NOLOCK) 
		ON SM.CountryID = CM.CountryID
		LEFT JOIN VisitInfo VIS 
        ON AM.AccountMasterId = VIS.AccountMasterId
		WHERE ('+ Convert(varchar(20),@pUserId) +' = 0 OR UM.UserId IN (SELECT UserId FROM #TempTeamUser)) 
         AND ('+ Convert(varchar(20),@pSourceFormId) +' = 0 OR AM.SourceFormId = '+ Convert(varchar(20),@pSourceFormId) +')
         ' + @SearchWhere + '
	) AS Rslt
   WHERE ('+Convert(varchar(20),@pmultiplyFigure)+' = 0 OR '+Convert(varchar(20),@ppageNo)+' = 0 OR Rslt.Row BETWEEN '+Convert(varchar(20),@startNo)+' AND '+Convert(varchar(20),@endNo)+')
   ORDER BY Rslt.AccountName'

	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END

    Exec (@SqlQuery)


	Print @SqlQuery
	
END
GO
