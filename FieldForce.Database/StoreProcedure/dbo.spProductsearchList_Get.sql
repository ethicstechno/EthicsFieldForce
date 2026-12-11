IF OBJECT_ID('dbo.spProductsearchList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProductsearchList_Get];
GO

CREATE PROCEDURE [dbo].[spProductsearchList_Get]
(
    @pUserId int= 0,
    @pParameterString VARCHAR(1000) = ''
)
AS
BEGIN

	Declare @CompanyMasterId numeric (18,0) 
	SET @CompanyMasterId = ( SELECT Convert(numeric(18,0),ISNULL(Replace(MAX(Parameter),'CompanyMasterId=',''),0)) FROM RptFC_SplitParameterString (@pParameterString) WHERE Parameter LIKE '%CompanyMasterId=%')


   
   SELECT 
		  ItemGroupMasterId AS DropdownKeyId,
		  Description AS DropdownValue,
          'ProductGroup' AS HeaderName
	FROM Munim001..ItemGroupMaster IGM
	Where 
	IGM.Layer1ItemGroupMasterId in (1,26) and IGM.Layer1ItemGroupMasterId<>IGM.ItemGroupMasterId and
	IGM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in (@CompanyMasterId))

	--Size
	Select Distinct 
		 IGPLD.ParameterValue as DropdownKeyId
		,IGPLD.ParameterValue as DropdownValue
		,'ProductSize' as HeaderName
	from Munim001..ItemGroupMaster IGM
	Inner Join Munim001..ItemGroupParameterList IGPL on IGM.ItemGroupMasterId=IGPL.ItemGroupMasterId and IGPL.ItemGroupParameterListId in (1)
	Inner Join Munim001..ItemGroupParameterListDetails IGPLD on IGPL.ItemGroupParameterListId=IGPLD.ItemGroupParameterListId
	Where 
	IGM.Layer1ItemGroupMasterId in (1,26) and IGM.Layer1ItemGroupMasterId<>IGM.ItemGroupMasterId and 
	IGPLD.ParameterValue<>'' and
	IGM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in (@CompanyMasterId))



	--Size
	select Distinct 
		 IGPLD.ParameterValue as DropdownKeyId
		,IGPLD.ParameterValue as DropdownValue
		,'ProductDesign' as HeaderName
	from Munim001..ItemGroupMaster IGM
	Inner Join Munim001..ItemGroupParameterList IGPL on IGM.ItemGroupMasterId=IGPL.ItemGroupMasterId and IGPL.ItemGroupParameterListId in (4)
	Inner Join Munim001..ItemGroupParameterListDetails IGPLD on IGPL.ItemGroupParameterListId=IGPLD.ItemGroupParameterListId
	Where 
	IGM.Layer1ItemGroupMasterId in (1,26) and IGM.Layer1ItemGroupMasterId<>IGM.ItemGroupMasterId and
	IGPLD.ParameterValue<>'' and
	IGM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in (@CompanyMasterId))



	--Size
	Select Distinct 
		 IGPLD.ParameterValue as DropdownKeyId
		,IGPLD.ParameterValue as DropdownValue
		,'ProductSeries' as HeaderName
	--,'' as HeaderName
	From Munim001..ItemGroupMaster IGM
	Inner Join Munim001..ItemGroupParameterList IGPL on IGM.ItemGroupMasterId=IGPL.ItemGroupMasterId and IGPL.ItemGroupParameterListId in (3)
	Inner Join Munim001..ItemGroupParameterListDetails IGPLD on IGPL.ItemGroupParameterListId=IGPLD.ItemGroupParameterListId
	Where 
	IGM.Layer1ItemGroupMasterId in (1,26) and IGM.Layer1ItemGroupMasterId<>IGM.ItemGroupMasterId and 
	IGPLD.ParameterValue<>''and
	IGM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in (@CompanyMasterId))


	--Size
	Select Distinct 
		 IGPLD.ParameterValue as DropdownKeyId
		,IGPLD.ParameterValue as DropdownValue
		,'ProductGrade' as HeaderName
	--,'' as HeaderName
	From Munim001..ItemGroupMaster IGM
	Inner Join Munim001..ItemGroupParameterList IGPL on IGM.ItemGroupMasterId=IGPL.ItemGroupMasterId and IGPL.ItemGroupParameterListId in (5)
	Inner Join Munim001..ItemGroupParameterListDetails IGPLD on IGPL.ItemGroupParameterListId=IGPLD.ItemGroupParameterListId
	Where 
	IGM.Layer1ItemGroupMasterId in (1,26) and IGM.Layer1ItemGroupMasterId<>IGM.ItemGroupMasterId and
	IGPLD.ParameterValue<>'' and
	IGM.ItemGroupMasterId Not In (Select RestrictedObjectId from Munim001..RestrictionMaster where FormId=11 and RestrictFormId=22 and MasterId in (@CompanyMasterId))


END;
GO
