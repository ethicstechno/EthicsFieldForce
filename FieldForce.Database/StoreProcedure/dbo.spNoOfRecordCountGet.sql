IF OBJECT_ID('dbo.spNoOfRecordCountGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spNoOfRecordCountGet];
GO

/*********************************************************************
SP Name		: spNoOfRecordCountGet
Created By	: Goletar.Nikunj
Create On	: 2025-06-17
Modified By : 
Modified On : 
Description : 
**********************************************************************/  
CREATE PROCEDURE [dbo].[spNoOfRecordCountGet]
(
	@tableName VARCHAR(100) = '',
	@dropdownMasterId NUMERIC(18, 0) = 0,
	@accountIdentification VARCHAR(50) = ''
)
AS  
BEGIN  

	SET NOCOUNT ON	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
		
	DECLARE @l_Query VARCHAR(8000) = ''

	IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = @tableName)
	BEGIN
		
		IF @tableName = 'DropdownMasterDetails'
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + @tableName + ' with (Nolock)
			WHERE DropdownMasterId = ' + CONVERT(VARCHAR(21), @dropdownMasterId)


		END
		ELSE IF @tableName = 'tblAccountMaster'
		BEGIN
			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + QUOTENAME(@tableName) + ' WITH (NOLOCK)
			WHERE 1=1 '

			-- Apply accountIdentification filter only if parameter is not empty
			IF LEN(@accountIdentification) > 0
			BEGIN

				SET @l_Query = @l_Query + ' AND AccountIdentification = ''' + @accountIdentification + ''' '
			
			END

		END
		ELSE IF @tableName = 'PriceList'
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + @tableName + ' with (Nolock)
			WHERE PriceListType = ' + CONVERT(VARCHAR(21), @dropdownMasterId)


		END
		ELSE IF @tableName = 'FollowUp'
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + @tableName + ' FU with (Nolock)			
			INNER JOIN AccountMaster AM
			ON AM.AccountMasterId = FU.FollowUpUserMasterId
			AND TableName = ''' + @accountIdentification + '''
			AND ReferenceId = ' + CONVERT(VARCHAR(21), @dropdownMasterId) + '
			INNER JOIN AccountMasterContactDetails COM
			ON COM.AccountMasterContactDetailsId = FU.CommunicationWithId
			LEFT JOIN DropdownMasterDetails DDMD
			ON DDMD.DropdownMasterDetailsId = FU.DDMFollowUpStatusId		
			LEFT JOIN DropdownMasterDetails DDMDR
			ON DDMDR.DropdownMasterDetailsId = FU.DDMLostReasonId
			'

		END
		ELSE IF @tableName = 'ProductionReceipt' AND @dropdownMasterId > 0
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + @tableName + ' FU with (Nolock)
			WHERE FU.FormId = ' + CONVERT(VARCHAR(21), @dropdownMasterId) + '			
			'

		END
		ELSE IF @tableName = 'SalesInvoice'
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM 
			(
				SELECT DISTINCT
					DP.DispatchPlanningId,
					PI.ProformaInvoiceId,
					ISNULL(SI.SalesInvoiceId, 0) AS SalesInvoiceId
				FROM DispatchPlanningDetails DPD
				INNER JOIN DispatchPlanning DP
					ON DPD.DispatchPlanningId = DP.DispatchPlanningId
				INNER JOIN ProformaInvoiceDetails PID
					ON PID.ProformaInvoiceDetailsId = DPD.ProformaInvoiceDetailsId
				INNER JOIN ProformaInvoice PI
					ON PI.ProformaInvoiceId = PID.ProformaInvoiceId
				LEFT JOIN 
				(
					SELECT 
						SID2.SalesInvoiceId,
						SID2.DispatchPlanningDetailsId,
						SUM(SID2.UnitQuantity) AS UnitQuantity
					FROM SalesInvoiceDetails SID2
					GROUP BY SID2.DispatchPlanningDetailsId, SID2.SalesInvoiceId
				) AS SID
					ON SID.DispatchPlanningDetailsId = DPD.DispatchPlanningDetailsId
				LEFT JOIN ' + @tableName + ' SI
					ON SI.SalesInvoiceId = SID.SalesInvoiceId
				WHERE DPD.LoadUnitQuantity > 0
			) AS Tbl		
			'

		END
		ELSE
		BEGIN

			SET @l_Query = '
			SELECT COUNT(1) AS NoOfRecordCount 
			FROM ' + @tableName + ' with (Nolock)
			'

		END

		EXEC (@l_Query)

	END
	ELSE
	BEGIN

		SELECT 0 AS NoOfRecordCount 

	END

	SET NOCOUNT OFF

END
GO
