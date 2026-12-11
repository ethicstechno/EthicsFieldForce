IF OBJECT_ID('dbo.spPaymentFollowUp_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spPaymentFollowUp_InsertUpdate];
GO

-- Created By : Satish Siddhantar (28/Jun/2022)
-- Modified by : 
--Drop procedure spExpense_Add

/*
Declare @iError int, @pControlModeID int
SET @pControlModeID = 0
EXEC @iError = spExpense_Add @pControlModeID OUTPUT,'1',2,1,1
Select @iError AS Error, @pControlModeID AS ControlModeID

Select * from tblExpense
*/

Create PROCEDURE [dbo].[spPaymentFollowUp_InsertUpdate]
	@pPaymentFollowUpId numeric (18,0) output,
    @pUserId numeric (18,0),
    @pFollowUpDate date,
    @pTableName varchar (100),
    @pReferenceId numeric (18,0),
    @pExpectedDate1 date,
    @pExpectedAmount1 numeric (18,2),
    @pExpectedDate2 date,
    @pExpectedAmount2 numeric (18,2),
    @pExpectedDate3 date,
    @pExpectedAmount3 numeric (18,2),
    @pExpectedDate4 date,
    @pExpectedAmount4 numeric (18,2),
    @pRemarks varchar(500)
	
AS
BEGIN
	BEGIN TRY
	
		BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;

		DECLARE @dCurrDateTime DATETIME
		SELECT @dCurrDateTime = GETDATE()
		
		IF NOT EXISTS ( SELECT 1 FROM tblUsers WITH (NOLOCK) WHERE UserID = @pUserId)		
		BEGIN
			RAISERROR('Invalid/Inactive logged in User',16,3);
		END

	
IF NOT EXISTS ( SELECT 1 FROM tblPaymentFollowUp WITH (NOLOCK) WHERE PaymentFollowUpId = @pPaymentFollowUpId)		
		BEGIN

		INSERT INTO [dbo].[tblPaymentFollowUp]
		 (
				 
				 UserId
				,FollowupDate
				,TableName
				,ReferenceId
				,ExpectedDate1
				,ExpectedAmount1
				,ExpectedDate2
				,ExpectedAmount2
				,ExpectedDate3
				,ExpectedAmount3
				,ExpectedDate4
				,ExpectedAmount4
				,Remarks
				,IsActive
				,CommandId
				,CreateBy
				,CreateDateTime
				
		   )
     VALUES
			(
				 
				 @pUserId
				,@pFollowUpDate
				,@pTableName
				,@pReferenceId 
				,@pExpectedDate1 
				,@pExpectedAmount1
				,@pExpectedDate2
				,@pExpectedAmount2 
				,@pExpectedDate3
				,@pExpectedAmount3
				,@pExpectedDate4
				,@pExpectedAmount4
				,@pRemarks
				,1
				,1
				,@pUserId
				,GetDate()

			 )

	End
Else
Begin

		select 1

End

			
		COMMIT TRANSACTION
END TRY	
	
	BEGIN CATCH
		DECLARE @ErrorMessage NVARCHAR(4000);
		DECLARE @ErrorSeverity INT;
		DECLARE @ErrorState INT;

		SELECT 
			@ErrorMessage = ERROR_MESSAGE(),
			@ErrorSeverity = ERROR_SEVERITY(),
			@ErrorState = ERROR_STATE();

		IF @@TRANCOUNT > 0
		BEGIN			
			ROLLBACK TRANSACTION
		END

		-- Use RAISERROR inside the CATCH block to return error
		-- information about the original error that caused
		-- execution to jump to the CATCH block.
		RAISERROR (@ErrorMessage, -- Message text.
				   @ErrorSeverity, -- Severity.
				   @ErrorState -- State.
				   );
			
	END CATCH;
END
GO
