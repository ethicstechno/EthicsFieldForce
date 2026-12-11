IF OBJECT_ID('dbo.ETSSP_CityAndAccountDataTransferFromERP', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_CityAndAccountDataTransferFromERP];
GO

CREATE Proc [dbo].[ETSSP_CityAndAccountDataTransferFromERP]
As
Begin

Begin Tran

SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	
	Create Table #TempCityList
	(
		  CityMasterId numeric (18,0)
		 ,CityName varchar (100)
		 ,State varchar (100)
		 ,StateCode varchar (10)
		 ,Country varchar (100)
		 ,CountryCode varchar (10)
		 ,CityCategory varchar (100)
	)

Begin try
Begin

	
	Insert Into #TempCityList
	Select 
		  a.CityMasterId
		 ,a.CityName
		 ,a.State
		 ,a.StateCode
		 ,a.Country
		 ,a.CountryCode
		 ,CTM.CategoryName as CityCategory
	From Munim001..CityMaster a
	Inner Join Munim001..CategoryMaster b on a.CategoryMasterId=b.categoryMasterId
	Inner Join Munim001.Dbo.CategoryMaster CTM  With (Nolock) on a.CategoryMasterId=CTM.CategoryMasterId
	Inner Join tblCityCategoryMaster CM on CTM.CategoryName=CM.CityCategoryName
	Where 
	a.CategoryMasterId in (367,368,369,370) AND 
	A.CityMasterId NOT IN (SELECT ERPCityMasterId From tblCityMaster)



	Insert Into tblCountryMaster
	Select 
		Distinct
		-- ROW_NUMBER () Over (order by Country) as CountryID
		 Left(Country,2) as CountryCode
		,Country as CountryName
		,1 as IsActive
		,0 as IsDeleted
		,1 as CommandID
		,1 as CreateBy
		,Getdate() as CreateDateTime
		,0 as UpdateBy
		,null as UpdateDateTime
		,0 as DeleteBy
		,null as DeleteDateTime
	From #TempCityList a
	Where A.Country NOT IN (SELECT CountryName From tblCountryMaster) 


	Insert Into tblStateMaster
	Select 
		Distinct
		 CO.CountryID
		,a.StateCode as StateCode
		,(CASE WHEN a.[State]='OTHER COUNTRY' THEN CO.CountryName ELSE STATE END) as StateName
		,1 as IsActive
		,0 as IsDeleted
		,1 as CommandID
		,1 as CreateBy
		,Getdate() as CreateDateTime
		,0 as UpdateBy
		,null as UpdateDateTime
		,0 as DeleteBy
		,null as DeleteDateTime
	From #TempCityList a
	Inner Join tblCountryMaster co on a.Country=co.CountryName
	Where 
	A.[State] NOT IN (SELECT StateName From tblStateMaster) 



	SET IDENTITY_INSERT tblCityMaster ON

	Insert Into tblCityMaster
	(
		 CityID
		,StateID
		,StateZoneId
		,CityName
		,CityCategoryId
		,IsActive
		,IsDeleted
		,CommandID
		,CreateBy
		,CreateDateTime
		,UpdateBy
		,UpdateDateTime
		,DeleteBy
		,DeleteDateTime
		,ERPCityMasterId
	)
	Select 
		 A.CityMasterId AS CityID
		,sm.StateID
		,0 as StateZoneId
		,a.CityName
		,cm.CityCategoryId
		,1 as IsActive
		,0 as IsDeleted
		,1 as CommandID
		,1 as CreateBy
		,GetDate() as CreateDateTime
		,0 AS UpdateBy
		,NULL AS UpdateDateTime
		,0 AS DeleteBy
		,NULL AS DeleteDateTime
		,a.CityMasterId as ERPCityMasterId
	From #TempCityList a
	Inner Join tblCityCategoryMaster CM on a.CityCategory=CM.CityCategoryName
	Inner Join tblStateMaster sm on a.State=sm.StateName
	Inner Join tblCountryMaster co on a.Country=co.CountryName
	Where 
	A.CityMasterId NOT IN (SELECT ERPCityMasterId From tblCityMaster)

	SET IDENTITY_INSERT tblCityMaster OFF

	
	Insert into tblAccountMaster
	(
		CategoryMasterId
		,AccountName
		,Address
		,PinCode
		,CityId
		,PhoneNo
		,Email
		,ContactPersonName
		,ContactPersonPhoneNo
		,ContactPersonEmail
		,ParentAccountMasterId
		,HandledByUserId
		,Remakrs
		,Latitude
		,Longitude
		,Location
		,IsActive
		,CommandId
		,CreateBy
		,CreateDateTime
		,UpdateBy
		,UpdateDateTime
		,Deleteby
		,DeleteDateTime
		,ERPAccountMasterId
		,DDMRegionId
		,DDMIndustryTypeId
		,DDMReferenceSourceId
		,FilePath1
		,FilePath2
		,FilePath3
		,FilePath4
	)
	SELECT 
		 CM.CategoryMasterId
		,Left(AM.AccountName,100) as AccountName
		,Left(AM.Address1+' '+AM.Address2,250) as Address
		,(Case When ISNUMERIC(Isnull(left(AM.PinCode,6),0))=1 then convert(numeric(18,0),Isnull(left(AM.PinCode,6),0)) else 0 end) as PinCode
		,Isnull(ct.CityID,0) as CityId
		,Left(AM.Phone1,10) as PhoneNo
		,Left(AM.Email,50) as  Email
		,Left(ISNULL(CP.ContactPerson,''),50) as ContactPersonName
		,(Case When ISNUMERIC(ISNULL(CP.Phone1,0))=1 then Left(ISNULL(CP.Phone1,''),10) else '' end) as ContactPersonPhoneNo
		,Isnull(CP.EMail,'') as ContactPersonEmail
		,0 as ParentAccountMasterId
		,1 as HandledByUserId
		,'' as Remakrs
		,0 as Latitude
		,0 as Longitude
		,'' as Location
		,1 as IsActive
		,1 as CommandId
		,1 as CreateBy
		,AM.EntryDateTime as CreateDateTime
		,Null as UpdateBy
		,Null as UpdateDateTime
		,Null as Deleteby
		,Null as DeleteDateTime
		,AM.AccountMasterId as ERPAccountMasterId
		,Isnull(d1.DropdownKeyId,0) as DDMRegionId
		,Isnull(d2.DropdownKeyId,0) as DDMIndustryTypeId
		,Isnull(d3.DropdownKeyId,0) as DDMReferenceSourceId
		,'' as FilePath1
		,'' as FilePath2
		,'' as FilePath3
		,'' as FilePath4
	FROM Munim001.Dbo.AccountMaster AM 
	Inner Join Munim001.Dbo.CategoryMaster CTM  With (Nolock) on AM.CategoryMasterId=CTM.CategoryMasterId and AM.AccountIdentification in ('D','P')
	Left Join Munim001..AccountMasterUDf AMU on AM.AccountMasterId=AMU.AccountMasterId
	Left Join DropdownMasterDetails d1 on (Isnull(AMU.UDF_Region_4,'')+Isnull(AMU.UDF_Region_3,''))=d1.DropdownValue and d1.DropdownMasterId=7
	Left Join DropdownMasterDetails d2 on (Isnull(AMU.UDF_IndustryType_4,'')+Isnull(AMU.UDF_IndustryType_3,''))=d2.DropdownValue and d2.DropdownMasterId=8
	Left Join DropdownMasterDetails d3 on (Isnull(AMU.UDF_ReferenceSource_4,'')+Isnull(AMU.UDF_ReferenceSource_3,''))=d3.DropdownValue and d3.DropdownMasterId=9
	Inner Join tblCategoryMaster CM on CTM.CategoryMasterId=CM.CategoryMasterId and CM.FormId=204
	Left Join tblCityMaster CT WITH (NOLOCK) ON CT.ERPCityMasterId = AM.CityMasterId
	Left Join (
					Select 
					CPD.* 
					From Munim001.Dbo.ContactPersonDetail CPD 
					Inner Join 
							(
								Select AccountMasterId,MAX(ContactPersonDetailId) as MaxContactPersonDetailId 
								From Munim001.Dbo.ContactPersonDetail 
								CPD Group by AccountMasterId
							) as MCPD on CPD.ContactPersonDetailId=MCPD.MaxContactPersonDetailId
				) as CP on AM.AccountMasterId=CP.AccountMasterId
	WHERE  
	AM.AccountIdentification in ('D','P') and 
	AM.AccountMasterId NOT IN (Select Isnull(ERPAccountMasterId,0) From tblAccountMaster) and AM.DeActivated = 0



	COMMIT
	Print ('COMMIT')

	End
End Try
Begin Catch
	Begin

		Rollback
		Print ('Rollback')

	End
End Catch

Drop Table #TempCityList

End
GO
