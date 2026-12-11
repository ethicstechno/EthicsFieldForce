/****** Object:  StoredProcedure [dbo].[spExpense_Add]    Script Date: 07-09-2024 11:54:53 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spOrderDetails_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spOrderDetails_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spOrderDetails_InsertUpdate]
(
	 @pOrderDetailsId numeric (18,0) 
	,@pOrderId numeric (18,0)
	,@pProductId numeric (18,0)
	,@pQuantity numeric (18,3)
	,@pRate numeric (18,4)
	,@pAmount numeric (18,2)
	,@pUserId numeric (18,0)
)	

AS
BEGIN
	BEGIN TRY
	
		BEGIN TRANSACTION	
		--SET NOCOUNT ON added to prevent extra result sets from
		--interfering with SELECT statements.
		SET NOCOUNT ON;
		
		DEclare @pUnit varchar (20)
		Select @pUnit=Unit From tblProduct Where ProductId=@pProductId

		If Isnull(@pOrderDetailsId,0)=0
		Begin

				INSERT INTO [dbo].[tblOrderDetails]
				(
					 OrderId
					,ProductId
					,Unit
					,Quantity
					,PendingQuantity
					,Rate
					,Amount
					,IsActive
					,CommandId

				)
				VALUES
				(
					 @pOrderId
					,@pProductId
					,@pUnit
					,@pQuantity
					,@pQuantity
					,@pRate
					,@pAmount
					,1
					,1
				)

			
		End
		Else
		Begin

				Update tblOrderDetails Set 
					 Quantity=@pQuantity
					,PendingQuantity=@pQuantity
					,Rate=@pRate
					,Amount=@pAmount
					,CommandId=2
					,UpdateBy=@pUserId
					,UpdateDateTime=Getdate()
				Where OrderDetailsId=@pOrderDetailsId

				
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


