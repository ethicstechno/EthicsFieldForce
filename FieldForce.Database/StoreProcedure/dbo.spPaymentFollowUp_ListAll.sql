IF OBJECT_ID('dbo.spPaymentFollowUp_ListAll', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spPaymentFollowUp_ListAll];
GO

CREATE proc [dbo].[spPaymentFollowUp_ListAll]
(
	 @pPaymentFollowUpId   numeric (18,0) = 0,  
	 @pUserId numeric (18,0) = 0,
	 @pTableName varchar(100) = '',
	 @pReferenceId numeric (18,0) = 0
)
As
Begin


	BEGIN TRY
	
		SET NOCOUNT ON

		DECLARE @iError INT	, @dCurrDateTime datetime

		Select 
		 PaymentFollowUpId
		,UserId
		,Convert(varchar(10),FollowupDate,103) as FollowupDate
		,TableName
		,ReferenceId
		,Convert(varchar(10),(Case When ExpectedDate1='19000101' Then null else ExpectedDate1 end),103) as ExpectedDate1
		,ExpectedAmount1
		,Convert(varchar(10),(Case When ExpectedDate2='19000101' Then null else ExpectedDate2 end),103) as ExpectedDate2
		,ExpectedAmount2
		,Convert(varchar(10),(Case When ExpectedDate3='19000101' Then null else ExpectedDate3 end),103) as ExpectedDate3
		,ExpectedAmount3
		,Convert(varchar(10),(Case When ExpectedDate4='19000101' Then null else ExpectedDate4 end),103) as ExpectedDate4
		,ExpectedAmount4
		,Remarks 
		From tblPaymentFollowUp
		Where UserId=@pUserId and TableName=@pTableName and ReferenceId=@pReferenceId
		Order by 
		CreateDateTime Desc


		-- COMMIT TRANSACTION

	
	END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		--IF @@TRANCOUNT > 1
		--BEGIN			
			--ROLLBACK TRANSACTION
		--END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;	
	
END


--Exec spTourPlan_ListAll 0,0,'20221101','20221116'
GO
