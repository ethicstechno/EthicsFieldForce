IF OBJECT_ID('dbo.ETSSP_ERPSalesFollowuUp_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ETSSP_ERPSalesFollowuUp_InsertUpdate];
GO

CREATE Proc [dbo].[ETSSP_ERPSalesFollowuUp_InsertUpdate]
(
 @VisitId numeric (18,0)
,@VisitDetailsId numeric (18,0)
)
As
Begin

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED 

	Declare @SalesFollowUpId numeric (18,0)
	Declare @CompanyMasterId numeric (18,0)
	Declare @BranchGodownMasterId numeric (18,0)
	Declare @CategoryMasterId numeric (18,0)
	Declare @YearId numeric (18,0)
	Declare @DocumentNo numeric (18,0)
	Declare @SalesFollowUpDetailsId numeric (18,0)

	Select 
		@SalesFollowUpId=SalesFollowUpId 
	From Munim001..SalesFollowUp 
	Where 
		EntryComputer='FFMSApp_Id='+Convert(varchar(20),@VisitId)

	Select 
		@SalesFollowUpDetailsId=SFD.SalesFollowupDetailsId 
	From tblVisitDetails VD
	Inner Join Munim001..SalesFollowupDetails SFD on SFD.SalesFollowupId=@SalesFollowUpId and VD.ReferenceId=(Case When VD.TableName='SalesQuotationDetails' Then SFD.SalesQuotationDetailsId else SFD.SalesInquiryDetailsId end)
	Where 
		VisitDetailsId=@VisitDetailsId 


	If Isnull(@SalesFollowUpId,0)=0		---ADD
	Begin

		Insert Into Munim001..SalesFollowup 
		(
			 CompanyMasterId
			,DivisionMasterId
			,BranchGodownMasterId
			,CategoryMasterId
			,PartyAccountMasterId
			,VisitToAccountMasterId
			,VisitorPersonAccountMasterId
			,NextVisitPersonAccountMasterId
			,NextVisitorPersonAccountMasterId
			,OrderGoesPartyAccountMasterId
			,CommonSerialId
			,DocumentNo
			,DocumentDate
			,ReferenceNo
			,ReferenceDate
			,FollowupDateTime
			,FollowupDetails
			,VisitTo
			,VisitorPerson
			,NextVisitDateTime
			,NextVisitPerson
			,NextVisitorPerson
			,AttentionDetail
			,OrderGoesParty
			,CloseReason
			,ModeofContact
			,FollowupStatus
			,SpecialNote
			,AuthorizationRequired
			,YearId
			,EntryDateTime
			,EntryComputer
			,EntryUserMasterId
			,EntryDepartmentMasterId
			,EntryVersion
			,EditDateTime
			,EditComputer
			,EditUserMasterId
			,EditDepartmentMasterId
			,EditVersion
			,AmendNo
			,AmendDate
			,LoginDetailsTransactionId
			,SourceFormId
			,Rating
			,DetailDescription
			,FollowupEndDateTime
		)
		Select 
			 V.CompanyMasterId
			,V.DivisionMasterId
			,V.BranchMasterId as BranchGodownMasterId
			,V.CategoryMasterId
			,AM.ERPAccountMasterId as PartyAccountMasterId
			,0 as VisitToAccountMasterId
			,U.ERPEmployeeId AS VisitorPersonAccountMasterId
			,0 AS NextVisitPersonAccountMasterId
			,0 AS NextVisitorPersonAccountMasterId
			,0 AS OrderGoesPartyAccountMasterId
			,0 AS CommonSerialId
			,0 AS DocumentNo
			,Convert(date,V.CreateDateTime) as DocumentDate
			,'VisitId='+Convert(varchar(20),VisitId) as  ReferenceNo
			,Convert(date,V.CreateDateTime) as ReferenceDate
			,convert(datetime,Convert(varchar(10),v.CreateDateTime,111)+' '+Convert(varchar(12),v.starttime)) as FollowupDateTime
			,V.VisitDetails as FollowupDetails
			,V.ContactPersonName as VisitTo
			,U.FirstName+' '+U.LastName as VisitorPerson
			,V.NextVisitDateTime as NextVisitDateTime
			,'' as NextVisitPerson
			,'' as NextVisitorPerson
			,V.NextVisitSubject as AttentionDetail
			,'' as OrderGoesParty
			,'' as CloseReason
			,(Case When v.ModeOfCommunication=1 then 'Personally' When v.ModeOfCommunication=2 then 'Phone' when v.ModeOfCommunication=3 then 'By Mail' else '' end) as ModeofContact
			,(Case When V.VisitStatus=1 then 'Not Now' When V.VisitStatus=2 then 'Fix In New Visit' When V.VisitStatus=3 then 'Close' else '' end) FollowupStatus
			,'' as SpecialNote
			,0 as AuthorizationRequired
			,(Select Max(YearId) From Munim001..CompanyGroupChild Where CompanyMasterId=V.CompanyMasterId and OpeningDate<=Convert(Date,V.CreateDateTime) and ClosingDate>=Convert(Date,V.CreateDateTime)) as  YearId
			,V.CreateDateTime as EntryDateTime
			,'FFMSApp_Id='+Convert(varchar(20),@VisitId) as EntryComputer
			,EUM.UserMasterId as EntryUserMasterId
			,EUM.DepartmentMasterId as EntryDepartmentMasterId
			,'' as EntryVersion
			,NULL AS EditDateTime
			,'' AS EditComputer
			,0 AS EditUserMasterId
			,0 AS EditDepartmentMasterId
			,'' AS EditVersion
			,0 AS AmendNo
			,NULL AS AmendDate
			,0 AS LoginDetailsTransactionId
			,CTM.ApplicableFormId AS SourceFormId
			,'' AS Rating
			,'' AS DetailDescription
			,convert(datetime,Convert(varchar(10),v.CreateDateTime,111)+' '+Convert(varchar(12),v.EndTime)) as FollowupEndDateTime 
		from EthicsFieldForce..tblVisit V
		Inner Join EthicsFieldForce..tblUsers U on V.CreateBy=U.UserId
		Inner Join EthicsFieldForce..tblAccountMaster AM on V.AccountMasterId=AM.AccountMasterId
		Inner Join Munim001..CategoryMaster CTM on V.CategoryMasterId=CTM.CategoryMasterId
		Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
		Where 
			V.VisitId=@VisitId

		Set @SalesFollowUpId=SCOPE_IDENTITY()

		Insert Into Munim001..SalesFollowupUDF
		(
			 SalesFollowupId
			,UDF_Probability_208
			,UDF_FollowupType_208 
		)
		Select 
		Distinct
			 @SalesFollowUpId as SalesFollowupId
			,Isnull(DDM1.DropdownValue,'') as  UDF_Probability_208
			,Isnull(DDM2.DropdownValue,'') as  UDF_FollowupType_208 
		From EthicsFieldForce..tblVisit V
		Inner Join EthicsFieldForce..tblUsers U on V.CreateBy=U.UserId
		Inner Join Munim001..CategoryMaster CTM on V.CategoryMasterId=CTM.CategoryMasterId
		Left Join Munim001..UserMaster EUM on U.ERPEmployeeId=EUM.AccountMasterId
		Left Join EthicsFieldForce..DropdownMasterDetails DDM1 on V.DDMStageId=DDM1.DropdownKeyId and DDM1.DropdownMasterId=11
		Left Join EthicsFieldForce..DropdownMasterDetails DDM2 on V.DDMVisitTypeId=DDM2.DropdownKeyId and DDM2.DropdownMasterId=10
		Where V.VisitId=@VisitId

		Select 
			 @CompanyMasterId=CompanyMasterId 
			,@BranchGodownMasterId=BranchGodownMasterId
			,@CategoryMasterId=CategoryMasterId
			,@YearId=YearId
		From Munim001..SalesFollowup Where SalesFollowupId=@SalesFollowUpId

		Select 
			@DocumentNo=Isnull(Max(DocumentNo),0)+1
		From Munim001..SalesFollowup 
		Where 
		CompanyMasterId=@CompanyMasterId and 
		BranchGodownMasterId=@BranchGodownMasterId and 
		CategoryMasterId=@CategoryMasterId and 
		YearId=@YearId

		Update Munim001..SalesFollowup Set DocumentNo=Isnull(@DocumentNo,0) where SalesFollowupId=@SalesFollowUpId


	End

	If Isnull(@SalesFollowUpDetailsId,0)=0
	Begin

		Insert Into Munim001..SalesFollowupDetails
		(
			 SalesFollowupId
			,SalesQuotationDetailsId
			,SalesInquiryDetailsId
		
		)
		Select 
			 @SalesFollowUpId
			,(Case When TableName='SalesQuotationDetails' then ReferenceId else 0 end) as SalesQuotationDetailsId
			,(Case When TableName='SalesInquiryDetails' then ReferenceId else 0 end) as SalesInquiryDetailsId
		From tblVisitDetails 
		Where 
			VisitDetailsId=@VisitDetailsId

	End

End
GO
