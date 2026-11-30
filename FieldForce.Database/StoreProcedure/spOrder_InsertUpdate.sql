/****** Object:  StoredProcedure [dbo].[spExpense_Add]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

ALTER PROCEDURE [dbo].[spOrder_InsertUpdate]
(
	 @pOrderId numeric (18,0) output
	,@pOrderDate Datetime
	,@pOrderMode tinyint
	,@pCategoryMasterId int
	,@pAccountMasterId numeric (18,0) 
	,@pContactPersonName varchar (50)
	,@pDistributorAccountMasterId numeric (18,0) 
	,@pRemarks varchar (500)
	,@pFilePath varchar (500)
	,@pStatusId tinyint
	,@pUserId  numeric (18,0) 
)	

AS
BEGIN
	BEGIN TRY
	
		BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
		
		If Isnull(@pOrderId,0)=0
		Begin

				INSERT INTO [dbo].[tblOrder]
				(
					 OrderDate
					,OrderMode
					,CategoryMasterId
					,AccountMasterId
					,ContactPersonName
					,DistributorAccountMasterId
					,Remarks
					,FilePath
					,StatusId
					,IsActive
					,CommandId
					,CreateBy
					,CreateDateTime

				)
				VALUES
				(
					 @pOrderDate
					,@pOrderMode
					,@pCategoryMasterId
					,@pAccountMasterId
					,@pContactPersonName
					,@pDistributorAccountMasterId
					,@pRemarks
					,@pFilePath
					,@pStatusId
					,1
					,1
					,@pUserId
					,Getdate()
				)

				Set @pOrderId=SCOPE_IDENTITY()  
		End
		Else
		Begin

				Update tblOrder Set 
					 CategoryMasterId=@pCategoryMasterId
					,OrderMode=@pOrderMode
					,AccountMasterId=@pAccountMasterId
					,ContactPersonName=@pContactPersonName
					,DistributorAccountMasterId=@pDistributorAccountMasterId
					,Remarks=@pRemarks
					,FilePath=@pFilePath
					,StatusId=@pStatusId
					,UpdateBy=@pUserId
					,UpdateDateTime=Getdate()
					,CommandId=2
				Where OrderId=@pOrderId

				Set @pOrderId=@pOrderId
		End
					
		COMMIT TRANSACTION

		Return @pOrderId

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


