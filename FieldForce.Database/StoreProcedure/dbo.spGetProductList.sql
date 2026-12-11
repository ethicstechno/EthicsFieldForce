IF OBJECT_ID('dbo.spGetProductList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spGetProductList];
GO

-- NEW SP : Mohit 20250829 (Group filter fixed)
CREATE PROCEDURE spGetProductList
(
    @pProductId numeric (18,0) = 0  
	,@pParameterString varchar (1000) = ''
	,@pPageNo numeric(18, 0) = 0
	,@pUserId INT = 0
	,@pEntryDateTime VARCHAR(80) = NULL
	,@pEditDateTime  VARCHAR(80) = NULL
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	SET NOCOUNT ON;  
	
	DECLARE @entryDate DATETIME = NULL;
	DECLARE @editDate  DATETIME = NULL;

	IF (ISDATE(@pEntryDateTime) = 1)
		SET @entryDate = CONVERT(DATETIME, @pEntryDateTime, 121);

	IF (ISDATE(@pEditDateTime) = 1)
		SET @editDate = CONVERT(DATETIME, @pEditDateTime, 121);

	
	Declare @ProductGroupWhere varchar(8000) 
	SET @ProductGroupWhere = ( 
		SELECT ISNULL(MAX(Parameter), 'ProductGroup=') 
		FROM RptFC_SplitParameterString (@pParameterString) 
		WHERE Parameter LIKE 'ProductGroup=%')

	Set @ProductGroupWhere = (
			CASE WHEN @ProductGroupWhere='ProductGroup=' 
			THEN '' 
			ELSE 'and IM.ProductGroup='''+ Replace(@ProductGroupWhere,'ProductGroup=','')+'''' 
			END)


	Declare @ProductSizeWhere varchar (max) 
	SET @ProductSizeWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductSize=0') 
		FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductSize IN (%')
	Set @ProductSizeWhere=(case when @ProductSizeWhere='ProductSize=0' or @ProductSizeWhere like '%()%' 
		Then '' 
		Else 'and '+Replace(Replace(@ProductSizeWhere,')',''),'ProductSize IN (','ProductSize IN (''')+''')' end)
			
	Declare @ProductDesignWhere varchar (max)
	SET @ProductDesignWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductDesign=0') 
		FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductDesign IN (%')
	Set @ProductDesignWhere=(case when @ProductDesignWhere='ProductDesign=0' or @ProductDesignWhere like '%()%' 
		Then '' 
		Else 'and '+Replace(Replace(@ProductDesignWhere,')',''),'ProductDesign IN (','ProductDesign IN (''')+''')' end)

	
	Declare @ProductGradeWhere varchar (max)
	SET @ProductGradeWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductGrade=0') 
		FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductGrade IN (%')
	Set @ProductGradeWhere=(case when @ProductGradeWhere='ProductGrade=0' or @ProductGradeWhere like '%()%' 
		Then '' 
		Else 'and '+Replace(Replace(@ProductGradeWhere,')',''),'ProductGrade IN (','ProductGrade IN (''')+''')' end)
	
	Declare @ProductSeriesWhere varchar (max)
	SET @ProductSeriesWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductSeries=0') 
		FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductSeries IN (%')
	Set @ProductSeriesWhere=(case when @ProductSeriesWhere='ProductSeries=0' or @ProductSeriesWhere like '%()%'  
		Then '' 
		Else 'and '+Replace(Replace(@ProductSeriesWhere,')',''),'ProductSeries IN (','ProductSeries IN (''')+''')' end)

	
	Declare @ProductNameWhere varchar (100) 
	SET @ProductNameWhere = ( SELECT ISNULL(MAX(Parameter),'') 
		FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductName%')
	Set @ProductNameWhere=(case when @ProductNameWhere='' Then 'ProductName Like ''%''' Else (@ProductNameWhere) end)

	
	DECLARE @startNo numeric(18, 0) = 0,
	@endNo numeric(18, 0) = 0,
	@multiplyFigure numeric(18, 0) = 20

	IF ( @pPageNo > 0 )
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @multiplyFigure) + 1)
		SET @endNo = (@pPageNo * @multiplyFigure)

	END
	
	IF OBJECT_ID('tempdb.dbo.#TempItemList','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempItemList

	END

	Create Table #TempItemList
	(
		  AutoId numeric (18,0) identity (1,1)
		, SrNo numeric (18,0)
		, ProductId numeric (18,0)
		, ProductCode varchar (25)
		, ProductName varchar (150)
		, Unit varchar (20)
		, AltUnit varchar (20)
		, ConversionFactor numeric (28,15)
		, MRP numeric (18,4)
		, SalesPrice numeric (18,4)
		, IsPriceEditable bit
		, IsPriceVisible bit
		, Scheme varchar (250)
		, FilterParameter1 varchar (100)
		, FilterParameter2 varchar (100)
		, FilterParameter3 varchar (100)
		, FilterParameter4 varchar (100)
		, FilterParameter5 varchar (100)
		, ImgFilePath varchar (500)
		, EntryDateTime datetime
		, EditDateTime datetime
	)

	Declare @SqlQuery varchar(max)
	Set @SqlQuery='
	Insert Into #TempItemList 
	Select * From 
	(
		SELECT 
			  ROW_NUMBER() OVER (ORDER BY ProductName) AS Row
			, IM.ProductId
			, Convert(varchar(20),IM.ProductId) as ProductCode
			, IM.ProductName
			, IM.Unit
			, IM.AltUnit
			, IM.ConversionFactor
			, IM.MRP
			, IM.SalesPrice
			, IM.IsPriceEditable
			, IM.IsPriceVisible
			, IM.Scheme
			, ProductGroup as FilterParameter1
			, ProductSize as FilterParameter2
			, ProductDesign as FilterParameter3
			, ProductGrade as FilterParameter4
			, ProductSeries as FilterParameter5
			, FilePath AS ImgFilePath
			, EntryDatetime AS EntryDateTime
			, EditDateTime AS EditDateTime
		FROM Munim001..XXtblProduct IM
		WHERE 
		'+@ProductNameWhere+' and
		('+Convert(varchar(20),@pProductId)+'=0 or IM.ProductId='+Convert(varchar(20),@pProductId)+') 
		'+@ProductGroupWhere+'
		'+@ProductSizeWhere+'
		'+@ProductDesignWhere+'
		'+@ProductGradeWhere+'
		'+@ProductSeriesWhere+'
		AND (
			(' + ISNULL(''''+CONVERT(VARCHAR(23),@entryDate,121)+'''','NULL') + ' IS NULL 
			  OR (IM.EntryDatetime < ' + ISNULL(''''+CONVERT(VARCHAR(23),@entryDate,121)+'''','NULL') + ' 
			  AND IM.EntryDatetime IS NOT NULL))
			AND 
			(' + ISNULL(''''+CONVERT(VARCHAR(23),@editDate,121)+'''','NULL') + ' IS NULL 
			  OR (IM.EditDateTime < ' + ISNULL(''''+CONVERT(VARCHAR(23),@editDate,121)+'''','NULL') + ' 
			  AND IM.EditDateTime IS NOT NULL))
	)
	) AS Rslt
	WHERE ('+Convert(varchar(20),@pPageNo)+' = 0 OR Rslt.Row BETWEEN '+Convert(varchar(20),@startNo)+' AND '+Convert(varchar(20),@endNo)+')
	ORDER BY Rslt.ProductName'

	--Print (@SqlQuery)
	Exec  (@SqlQuery)

	Select *
	From #TempItemList 

	DROP TABLE IF EXISTS #TempItemList

	SET NOCOUNT OFF; 

END
GO
