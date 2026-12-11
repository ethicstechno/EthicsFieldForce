IF OBJECT_ID('dbo.spShippingAddress_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spShippingAddress_Get];
GO

CREATE PROCEDURE [dbo].[spShippingAddress_Get]
(
	@pAccountMasterId NUMERIC(18,0) = 0
   ,@pUserId NUMERIC(18,0) = 0
   ,@pParameterString VARCHAR(1000) = ''
   ,@pPageNo NUMERIC(18,0) = 0  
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
	

	--CREATE TABLE #TempTeamUser
	--(
	--	UserId INT
	--	,ReportingToId INT
	--	,DesignationName VARCHAR(50)
	--	,Level INT
	--)
	
	--INSERT INTO #TempTeamUser
	--EXEC ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	DECLARE @startNo numeric(18, 0) = 0,
	@endNo numeric(18, 0) = 0,
	@multiplyFigure numeric(18, 0) = 20

	IF ( @pPageNo > 0 )
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @multiplyFigure) + 1)
		SET @endNo = (@pPageNo * @multiplyFigure)

	END

	SELECT *
	FROM 
	(
		SELECT 
			ROW_NUMBER() OVER (ORDER BY AM.ShippingAddressId) AS Row,
			AM.ShippingAddressId  AS ShippingAddressId,
			Left(AM.Address1+', '+AM.Address2+' '+AM.Address3+', '+CM.CityName+', '+SM.StateName,250) AS ShippingAddress,
			CM.CityName AS CityName,
			SM.StateName AS StateName,
			AM.GSTNo,
			AM1.AccountMasterId		
		FROM Munim001..ShippingAddress AM
		Inner Join tblAccountMaster AM1 on am.AccountMasterId=am1.ERPAccountMasterId and (@pAccountMasterId = 0 OR AM1.AccountMasterId = @pAccountMasterId)
		INNER JOIN tblCityMaster CM
		ON CM.ERPCityMasterId = AM.CityMasterId

		--AND AM.IsActive = 1
		--AND AM.DeleteDateTime IS NULL
		--INNER Join Munim001..AccountMaster AM1 on AM.AccountMasterId=AM1.AccountMasterId
		INNER JOIN tblStateMaster SM
		ON SM.StateID = CM.StateID
		--LEFT JOIN tblUsers UM 
		--ON AM.HandledByUserId=UM.UserId
	) AS Rslt
	WHERE (@pPageNo = 0 OR Rslt.Row BETWEEN @startNo AND @endNo)
	
	IF OBJECT_ID('tempdb.dbo.#TempTeamUser','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempTeamUser

	END

END
GO
