/****** Object:  StoredProcedure [dbo].[spExpense_Add]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrder_Delete')
BEGIN
	DROP PROCEDURE [dbo].[spOrder_Delete]
END
GO

CREATE PROCEDURE [dbo].[spOrder_Delete]
(
	 @pOrderId numeric (18,0)
	,@pUserId numeric (18,0)
	,@pRemarks varchar (500)

)	

AS
BEGIN
	BEGIN TRY
	
		BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
		
				Update tblOrder Set 
					 IsActive=0
					,CommandId=3
					,Deleteby=@pUserId
					,DeleteDateTime=Getdate()
					,DeleteRemarks=@pRemarks
				Where OrderId=@pOrderId

				Update tblOrderDetails Set 
					 IsActive=0
					,CommandId=3
					,Deleteby=@pUserId
					,DeleteDateTime=Getdate()
				Where OrderId=@pOrderId
					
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


