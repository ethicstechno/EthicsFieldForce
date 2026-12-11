IF OBJECT_ID('dbo.spCitySearchListPageNoWise_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spCitySearchListPageNoWise_Get];
GO

CREATE PROCEDURE spCitySearchListPageNoWise_Get
(
	@pParameterString VARCHAR(1000) = '',  -- e.g. CityName=Surat,StateId=12
	@pPageNo NUMERIC(18,0) = 0
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON

	DECLARE @CityNameWhere VARCHAR(500)
	SET @CityNameWhere = (SELECT ISNULL(MAX(Parameter), '') FROM RptFC_SplitParameterString(@pParameterString) WHERE Parameter LIKE 'CityName%')
	SET @CityNameWhere = (CASE 
							WHEN @CityNameWhere = '' THEN 'CityName LIKE ''%'''
							ELSE REPLACE(@CityNameWhere, 'CityName', 'CityName') 
						  END)

	DECLARE @StateIdWhere VARCHAR(100)
	SET @StateIdWhere = (SELECT ISNULL(MAX(Parameter), '') FROM RptFC_SplitParameterString(@pParameterString) WHERE Parameter LIKE 'StateId%')
	SET @StateIdWhere = (CASE 
							WHEN @StateIdWhere = '' THEN '' 
							ELSE @StateIdWhere 
						 END)

	DECLARE @startNo NUMERIC(18, 0) = 0,
			@endNo NUMERIC(18, 0) = 0,
			@multiplyFigure NUMERIC(18, 0) = 20

	IF (@pPageNo > 0)
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @multiplyFigure) + 1)
		SET @endNo = (@pPageNo * @multiplyFigure)

	END

	DECLARE @SQLQuery VARCHAR(MAX)
	SET @SQLQuery = '
	SELECT 
		CityID,
		CityName,
		StateID
	FROM
	(
		SELECT 
			ROW_NUMBER() OVER (ORDER BY CityName) AS Row,
			CityID,
			UPPER(CityName) AS CityName,
			StateID
		FROM tblCityMaster WITH (NOLOCK)
		WHERE IsDeleted = 0 AND IsActive = 1
			AND ' + @CityNameWhere + 
			(CASE WHEN @StateIdWhere <> '' THEN ' AND ' + @StateIdWhere ELSE '' END) + '
	) AS Rslt
	WHERE (' + CONVERT(VARCHAR(20), @pPageNo) + ' = 0 OR Rslt.Row BETWEEN ' + CONVERT(VARCHAR(20), @startNo) + ' AND ' + CONVERT(VARCHAR(20), @endNo) + ')
	ORDER BY Rslt.CityName'

	--PRINT (@SQLQuery)
	EXEC (@SQLQuery)

	SET NOCOUNT OFF

END
GO
