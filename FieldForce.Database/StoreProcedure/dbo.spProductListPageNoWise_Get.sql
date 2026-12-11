SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spProductListPageNoWise_Get')
BEGIN
	DROP PROCEDURE [dbo].[spProductListPageNoWise_Get]
END
GO

CREATE PROCEDURE [dbo].[spProductListPageNoWise_Get]
(
	-- Add the parameters for the stored procedure here  
	 @pProductId numeric (18,0) = 0  
	,@pParameterString varchar (1000) = ''
	,@pPageNo numeric(18, 0) = 0
	,@pUserId INT = 0
)
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET NOCOUNT ON;  
	

	Declare @ProductGroupIdWhere varchar (100) 
	SET @ProductGroupIdWhere = ( SELECT ISNULL(MAX(Parameter), 'ProductGroupId=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductGroupId=%')
	Set @ProductGroupIdWhere=(case when @ProductGroupIdWhere='ProductGroupId=0' Then '' Else 'and '+Replace(@ProductGroupIdWhere,'ProductGroup','ItemGroupMaster') end)

	Declare @ProductSizeWhere varchar (max) 
	SET @ProductSizeWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductSize=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductSize IN (%')
	Set @ProductSizeWhere=(case when @ProductSizeWhere='ProductSize=0' or @ProductSizeWhere like '%()%' Then '' Else 'and '+Replace(Replace(@ProductSizeWhere,')',''),'ProductSize IN (','Itg_Tiles_SizeInMM IN (''')+''')' end)

	Declare @ProductDesignWhere varchar (max)
	SET @ProductDesignWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductDesign=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductDesign IN (%')
	Set @ProductDesignWhere=(case when @ProductDesignWhere='ProductDesign=0' or @ProductDesignWhere like '%()%' Then '' Else 'and '+Replace(Replace(@ProductDesignWhere,')',''),'ProductDesign IN (','Itg_Tiles_Design IN (''')+''')' end)

	Declare @ProductSeriesWhere varchar (max)
	SET @ProductSeriesWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductSeries=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductSeries IN (%')
	Set @ProductSeriesWhere=(case when @ProductSeriesWhere='ProductSeries=0' or @ProductSeriesWhere like '%()%'  Then '' Else 'and '+Replace(Replace(@ProductSeriesWhere,')',''),'ProductSeries IN (','Itg_Tiles_Series IN (''')+''')' end)

	Declare @ProductGradeWhere varchar (max)
	SET @ProductGradeWhere = ( SELECT ISNULL(Replace(MAX(Parameter),'|',''','''), 'ProductGrade=0') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductGrade IN (%')
	Set @ProductGradeWhere=(case when @ProductGradeWhere='ProductGrade=0' or @ProductGradeWhere like '%()%' Then '' Else 'and '+Replace(Replace(@ProductGradeWhere,')',''),'ProductGrade IN (','Itg_Tiles_Grade IN (''')+''')' end)

	Declare @CompanyMasterId numeric (18,0) 
	SET @CompanyMasterId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'CompanyMasterId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CompanyMasterId=%')

	Declare @BranchGodownMasterId numeric (18,0) 
	SET @BranchGodownMasterId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'BranchMasterId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%BranchMasterId=%')

	Declare @PartyAccountMasterId numeric (18,0) 
	SET @PartyAccountMasterId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'AccountMasterId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%AccountMasterId=%')

	Declare @PartyAccountGroupMasterId numeric (18,0) 
	Declare @ERPPartyAccountMasterId numeric (18,0)

	Select @PartyAccountGroupMasterId=EAM.DebitAccountGroupMasterId,@ERPPartyAccountMasterId=AM.ERPAccountMasterId 
	From tblAccountMaster AM 
	Inner Join Munim001..AccountMaster EAM on AM.ERPAccountMasterId=EAM.AccountMasterId
	Where AM.AccountMasterId=@PartyAccountMasterId

	Declare @ItemGroupCompanyRestrictionWhere varchar(max)
	set @ItemGroupCompanyRestrictionWhere=
	('and IM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in ('+Convert(varchar(20),@CompanyMasterId)+'))')

	Declare @FormId numeric (18,0) 
	SET @FormId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'FormId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%FormId=%')

	Declare @ProductNameWhere varchar (100) 
	SET @ProductNameWhere = ( SELECT ISNULL(MAX(Parameter),'') FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE 'ProductName%')
	Set @ProductNameWhere=(case when @ProductNameWhere='' Then 'ProductName Like ''%''' Else (@ProductNameWhere) end)

	Declare @ProductCodewhere varchar (100)=''
	If @FormId=212
	Begin

		Set @ProductCodewhere='and Productcode=''STE'''

	End


	--If (@ProductSizeWhere<>'' or @ProductDesignWhere<>'' or @ProductSeriesWhere<>'' or @ProductGradeWhere<>'' or @ProductGroupIdWhere<>'') and @pPageNo=2
	--Begin

	--	Set @pPageNo=1 

	--End
	

	DECLARE @startNo numeric(18, 0) = 0,
	@endNo numeric(18, 0) = 0,
	@multiplyFigure numeric(18, 0) = 20

	IF ( @pPageNo > 0 )
	BEGIN

		SET @startNo = (((@pPageNo - 1) * @multiplyFigure) + 1)
		SET @endNo = (@pPageNo * @multiplyFigure)

	END

	Create Table #TempItemList
	(
	  AutoId numeric (18,0) identity (1,1)
	, SrNo numeric (18,0)
	, ProductId numeric (18,0)
	, ProductName varchar (100)
	, Unit varchar (20)
	, AltUnit varchar (20)
	, ConversionFactor numeric (28,15)
	, MRP numeric (18,2)
	, SalesPrice numeric (18,2)
	, SalesPrice1 numeric (18,2)
	, SalesPrice2 numeric (18,2)
	, StandardDiscount numeric (18,2)
	, AdditionalDiscount numeric (18,2)
	, IsPriceEditable bit
	, Scheme varchar (250)
	, ItemGroupMasterId numeric (18,0)
	, ItemName varchar (100)
	, ImgFilePath varchar(500)
	, PriceListDetailsId numeric (18,0)
	, SchemeDetailsId numeric (18,0)
	, AltUnitQuantity numeric (18,3)
	, QuantityRoundOffType tinyint
	, QuantityRoundOffTypeName varchar (25)
	, PerUnitWeight numeric (18,3)
	)


	Declare @SqlQuery varchar(max)
	Set @SqlQuery='
	Insert Into #TempItemList 
	Select * From 
	(
	SELECT 
		  ROW_NUMBER() OVER (ORDER BY ProductName) AS Row
		, IM.ProductId as ProductId
		, IM.ProductName
		, IM.Unit
		, IM.AltUnit AltUnit
		, IM.ConversionFactor
		, 0 as MRP
		, 0 as SalesPrice
		, 0 as SalesPrice1
		, 0 as SalesPrice2
		, 0 AS StandardDiscount
		, 0 AS AdditionalDiscount
		, 1 AS IsPriceEditable
		, ''Std. Price:0.00, Std Disc:0.00%, Add. Disc:0.0%'' AS Scheme
		, 0 ItemGroupMasterId
		, '''' ItemName
		, '''' AS ImgFilePath
		, 0 as PriceListDetailsId
		, 0 as SchemeDetailsId
		, 0 AS AltUnitQuantity
		, 1 AS QuantityRoundOffType
		, ''No Round Off'' as QuantityRoundOffTypeName
		, 0.00 as PerUnitWeight
	FROM tblProduct IM
	WHERE 
	'+Replace(@ProductNameWhere,'Product','Product')+'
	) AS Rslt
	WHERE ('+Convert(varchar(20),@pPageNo)+' = 0 OR Rslt.Row BETWEEN '+Convert(varchar(20),@startNo)+' AND '+Convert(varchar(20),@endNo)+')
	ORDER BY Rslt.ProductName'

	Print (@SqlQuery)
	Exec  (@SqlQuery)

	

	-----Company & Party Group & Parameter Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT
	
		
	-----Company & Party Group & Item Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId
	--Inner Join #TempItemList IM on DT.ItemMasterId=IM.ProductId

	-----Branch & Party Group & Parameter Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT
		
	-----Branch & Party Group & Item Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemMasterId=IM.ProductId

	-----Company & Party & Parameter Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT

	-----Company & Party & Item Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId
	--Inner Join #TempItemList IM on DT.ItemMasterId=IM.ProductId

	-----Branch & Party & Parameter Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT

	-----Branch & Party & Item Wise MRP
	--Update IM Set 
	--	 IM.MRP=(Case When Isnull(DT.MRP,0)=0 Then IM.MRP Else DT.MRP end)
	--	,IM.SalesPrice=(Case When Isnull(DT.Rate,0)=0 Then IM.SalesPrice Else DT.Rate end)
	--	,IM.PriceListDetailsId=(Case When Isnull(DT.Rate,0)=0 Then IM.PriceListDetailsId Else DT.ProductRateGenerationDetailsId end)
	--From Munim001..ProductRateGeneration H
	--Inner Join Munim001..ProductRateGenerationDetails DT on H.ProductRateGenerationId=DT.ProductRateGenerationId and H.ToDate Is null and DT.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..ProductRateGenerationBranchAccountDetails PRGBAD on DT.ProductRateGenerationDetailsId=PRGBAD.ProductRateGenerationDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on dt.ItemMasterId=IM.ProductId


	----Branch & Party Group & Parameter Wise Rate
	--Update IM Set 
	--	 IM.SalesPrice=(Case When DT.Rate=0 then IM.SalesPrice else DT.Rate end) 
	--	,IM.StandardDiscount=(Case When DT.StandardDiscountRate=0 then IM.StandardDiscount else DT.StandardDiscountRate end) 
	--	,IM.AdditionalDiscount=(Case When DT.AdditionalDiscountRate=0 then IM.AdditionalDiscount else DT.AdditionalDiscountRate end) 
	--	,IM.SchemeDetailsId=(Case When (Isnull(DT.Rate,0)=0 and (ISNULL(DT. StandardDiscountRate,0)+Isnull(AdditionalDiscountRate,0))=0) Then IM.SchemeDetailsId Else DT.SchemeDetailsId end)
	--From Munim001..Scheme H
	--Inner Join Munim001..SchemeDetails DT on H.SchemeId=DT.SchemeId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..SchemeBranchAccountDetails PRGBAD on DT.SchemeDetailsId=PRGBAD.SchemeDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT

	----Branch & Party Group & Item Wise Rate
	--Update IM Set 
	--	 IM.SalesPrice=(Case When DT.Rate=0 then IM.SalesPrice else DT.Rate end) 
	--	,IM.StandardDiscount=(Case When DT.StandardDiscountRate=0 then IM.StandardDiscount else DT.StandardDiscountRate end) 
	--	,IM.AdditionalDiscount=(Case When DT.AdditionalDiscountRate=0 then IM.AdditionalDiscount else DT.AdditionalDiscountRate end)
	--	,IM.SchemeDetailsId=(Case When  (Isnull(DT.Rate,0)=0 and (ISNULL(DT. StandardDiscountRate,0)+Isnull(AdditionalDiscountRate,0))=0) Then IM.SchemeDetailsId Else DT.SchemeDetailsId end) 
	--From Munim001..Scheme H
	--Inner Join Munim001..SchemeDetails DT on H.SchemeId=DT.SchemeId and H.ToDate Is null and Dt.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..SchemeBranchAccountDetails PRGBAD on DT.SchemeDetailsId=PRGBAD.SchemeDetailsId and PRGBAD.PartyAccountGroupMasterId=@PartyAccountGroupMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on Dt.ItemMasterId=IM.ProductId

	----Branch & Party & Parameter Wise Rate
	--Update IM Set 
	--	 IM.SalesPrice=(Case When DT.Rate=0 then IM.SalesPrice else DT.Rate end) 
	--	,IM.StandardDiscount=(Case When DT.StandardDiscountRate=0 then IM.StandardDiscount else DT.StandardDiscountRate end) 
	--	,IM.AdditionalDiscount=(Case When DT.AdditionalDiscountRate=0 then IM.AdditionalDiscount else DT.AdditionalDiscountRate end)
	--	,IM.SchemeDetailsId=(Case When  (Isnull(DT.Rate,0)=0 and (ISNULL(DT. StandardDiscountRate,0)+Isnull(AdditionalDiscountRate,0))=0) Then IM.SchemeDetailsId Else DT.SchemeDetailsId end) 
	--From Munim001..Scheme H
	--Inner Join Munim001..SchemeDetails DT on H.SchemeId=DT.SchemeId and H.ToDate Is null and DT.ItemMasterId=0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..SchemeBranchAccountDetails PRGBAD on DT.SchemeDetailsId=PRGBAD.SchemeDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemGroupMasterId=IM.ItemGroupMasterId and IM.ItemName COLLATE DATABASE_DEFAULT like DT.ItemParameterListValue COLLATE DATABASE_DEFAULT

	----Branch & Party & Item Wise Rate
	--Update IM Set 
	--	 IM.SalesPrice=(Case When DT.Rate=0 then IM.SalesPrice else DT.Rate end) 
	--	,IM.StandardDiscount=(Case When DT.StandardDiscountRate=0 then IM.StandardDiscount else DT.StandardDiscountRate end) 
	--	,IM.AdditionalDiscount=(Case When DT.AdditionalDiscountRate=0 then IM.AdditionalDiscount else DT.AdditionalDiscountRate end) 
	--	,IM.SchemeDetailsId=(Case When  (Isnull(DT.Rate,0)=0 and (ISNULL(DT. StandardDiscountRate,0)+Isnull(AdditionalDiscountRate,0))=0) Then IM.SchemeDetailsId Else DT.SchemeDetailsId end)
	--From Munim001..Scheme H
	--Inner Join Munim001..SchemeDetails DT on H.SchemeId=DT.SchemeId and H.ToDate Is null and DT.ItemMasterId>0 and H.CompanyMasterId=@CompanyMasterId
	--Inner Join Munim001..SchemeBranchAccountDetails PRGBAD on DT.SchemeDetailsId=PRGBAD.SchemeDetailsId and PRGBAD.PartyAccountMasterId=@ERPPartyAccountMasterId and PRGBAD.BranchGodownMasterId=@BranchGodownMasterId
	--Inner Join #TempItemList IM on DT.ItemMasterId=IM.ProductId

	--print (@ERPPartyAccountMasterId)

	Select 
		  ProductId
		, ProductName
		, Unit
		, AltUnit
		, ConversionFactor
		, MRP
		, SalesPrice
		, SalesPrice1
		, SalesPrice2
		, StandardDiscount
		, AdditionalDiscount
		, (case When @FormId=212 Then 1 else  0  end) as IsPriceEditable
		, 'MRP:'+Convert(varchar(20),MRP)+', Std. Price:'+Convert(varchar(20),SalesPrice)+', Std Disc:'+Convert(varchar(20),StandardDiscount)+'%, Add. Disc:'+Convert(varchar(20),AdditionalDiscount)+'%' AS Scheme
		, ImgFilePath
		, PriceListDetailsId
		, SchemeDetailsId
		, 1 QuantityRoundOffType
		, 0 PerUnitWeight
		,0 as StockQuantity
	    ,0 as ViewType 
		,'' AS ReferenceTableName
		, 0 AS ReferenceDetailsId
	From #TempItemList 
	--Where 
	--	@PartyAccountMasterId>0 and @CompanyMasterId>0 and @BranchGodownMasterId>0

	IF OBJECT_ID('tempdb.dbo.#TempItemList','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #TempItemList

	END
	
END
GO
