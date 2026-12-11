IF OBJECT_ID('dbo.spRestrictForwardTransaction', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spRestrictForwardTransaction];
GO

CREATE PROCEDURE spRestrictForwardTransaction
(
	@documentType VARCHAR(100) = '',
	@documentId NUMERIC(18, 0) = 0,
	@returnvalue INT = 0 OUTPUT
) 
AS  
BEGIN  

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	
	SET NOCOUNT ON;  
   
	SET @returnvalue = 0

	CREATE TABLE #EFFHT_TableName
	(
		AutoId INT IDENTITY(1,1),
		TableName VARCHAR(100),
		ColumnName VARCHAR(200)
	)

	CREATE TABLE #EFFHT_RecordCheck
	(
		AutoId INT IDENTITY(1,1),
		isExistRecord INT
	)

	DECLARE @uniqueColumnName VARCHAR(200) = ''
	SET @uniqueColumnName = REPLACE(@documentType, 'tbl', '')

	IF (LOWER(@documentType) = 'menumaster')
	BEGIN

		SET @uniqueColumnName = 'Form'

	END
	ELSE IF (LOWER(@documentType) = 'dropdownmasterdetails')
	BEGIN

		SET @uniqueColumnName = 'DDM'

	END
	ELSE IF (LOWER(@documentType) = 'appsettings')
	BEGIN

		SET @uniqueColumnName = 'Setting'

	END
	ELSE IF (LOWER(@documentType) = 'prospectcompanies')
	BEGIN

		SET @uniqueColumnName = 'ProspectCompany'

	END
	ELSE IF (LOWER(@documentType) = 'tblcitycategorymaster')
	BEGIN

		SET @uniqueColumnName = 'CityCategory'

	END
	ELSE IF (LOWER(@documentType) = 'tblcontrolmodemaster')
	BEGIN

		SET @uniqueColumnName = 'ControlMode'

	END
	ELSE IF (LOWER(@documentType) = 'tbldepartmentmaster')
	BEGIN

		SET @uniqueColumnName = 'Department'

	END
	ELSE IF (LOWER(@documentType) = 'tbldesignationmaster')
	BEGIN

		SET @uniqueColumnName = 'Designation'

	END
	ELSE IF (LOWER(@documentType) = 'tbldynamicpagemaster')
	BEGIN

		SET @uniqueColumnName = 'DynamicPage'

	END
	ELSE IF (LOWER(@documentType) = 'tblexpensestatusmaster')
	BEGIN

		SET @uniqueColumnName = 'ExpenseStatus'

	END
	ELSE IF (LOWER(@documentType) = 'tblexpenseTypemaster')
	BEGIN

		SET @uniqueColumnName = 'ExpenseType'

	END
	ELSE IF (LOWER(@documentType) = 'tblfeedbackmaster')
	BEGIN

		SET @uniqueColumnName = 'Feedback'

	END
	ELSE IF (LOWER(@documentType) = 'tblgendermaster')
	BEGIN

		SET @uniqueColumnName = 'Gender'

	END
	ELSE IF (LOWER(@documentType) = 'tblprefixmaster')
	BEGIN

		SET @uniqueColumnName = 'Prefix'

	END
	ELSE IF (LOWER(@documentType) = 'tblstatemaster')
	BEGIN

		SET @uniqueColumnName = 'State'

	END
	ELSE IF (LOWER(@documentType) = 'tblcountrymaster')
	BEGIN

		SET @uniqueColumnName = 'Country'

	END
	ELSE IF (LOWER(@documentType) = 'tblcitymaster')
	BEGIN

		SET @uniqueColumnName = 'City'

	END
	ELSE IF (LOWER(@documentType) = 'tbltripmaster')
	BEGIN

		SET @uniqueColumnName = 'Trip'

	END
	ELSE IF (LOWER(@documentType) = 'tbluserattendance')
	BEGIN

		SET @uniqueColumnName = 'Attendance'

	END
	ELSE IF (LOWER(@documentType) = 'tbluserattendancelocation')
	BEGIN

		SET @uniqueColumnName = 'AttendanceLocation'

	END
	ELSE IF (LOWER(@documentType) = 'tblUserCategoryGrades')
	BEGIN

		SET @uniqueColumnName = 'UserCategoryGradeName'

	END
	ELSE IF (LOWER(@documentType) = 'tblusers')
	BEGIN

		SET @uniqueColumnName = 'User'

	END
	ELSE IF (LOWER(@documentType) = 'tblusertriplocation')
	BEGIN

		SET @uniqueColumnName = 'TripLocation'

	END
	ELSE IF (LOWER(@documentType) = 'tblvehicletypemaster')
	BEGIN

		SET @uniqueColumnName = 'VehicleType'

	END
	ELSE IF (LOWER(@documentType) = 'tblzonemaster')
	BEGIN

		SET @uniqueColumnName = 'Zone'

	END
	ELSE IF (LOWER(@documentType) = 'UserRoles')
	BEGIN

		SET @uniqueColumnName = 'UserRole'

	END



	IF (LOWER(@documentType) = 'dropdownmasterdetails')
	BEGIN
		
		INSERT INTO #EFFHT_TableName
		SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME NOT LIKE (@documentType) AND COLUMN_NAME LIKE (@uniqueColumnName + '%')

	END
	ELSE
	BEGIN

		INSERT INTO #EFFHT_TableName
		SELECT TABLE_NAME, COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME NOT LIKE (@documentType) AND COLUMN_NAME LIKE (@uniqueColumnName + 'Id')

	END

	DECLARE @s_index INT = 1,
	@e_index INT = 0,
	@l_tableName VARCHAR(100) = '',
	@l_columnName VARCHAR(200) = '',
	@l_SqlQuery VARCHAR(4000) = ''

	SET @e_index = (SELECT COUNT(1) FROM #EFFHT_TableName)

	WHILE (@s_index <= @e_index)
	BEGIN

		SET @l_tableName = (SELECT TOP 1 TableName FROM #EFFHT_TableName WHERE AutoId = @s_index)
		SET @l_columnName = (SELECT TOP 1 ColumnName FROM #EFFHT_TableName WHERE AutoId = @s_index)

		TRUNCATE TABLE #EFFHT_RecordCheck
		SET @l_SqlQuery = ''

		SET @l_SqlQuery = '
		IF EXISTS ( SELECT TOP 1 1 FROM ' + @l_tableName + ' WHERE ' + @l_columnName + ' = ' + CONVERT(VARCHAR(21), @documentId) + ')
		BEGIN

			INSERT INTO #EFFHT_RecordCheck
			SELECT 1

		END '

		EXEC (@l_SqlQuery)

		IF EXISTS ( SELECT TOP 1 1 FROM #EFFHT_RecordCheck )
		BEGIN

			BREAK;

		END

		SET @s_index = @s_index + 1

	END


	IF EXISTS (SELECT TOP 1 1 FROM #EFFHT_RecordCheck)
	BEGIN

		SET @returnvalue = -1

	END
	ELSE
	BEGIN

		SET @returnvalue = 1

	END

	IF ( @returnvalue = 1)
	BEGIN

		IF(LOWER(@documentType) = 'inquirydetails')
		BEGIN

			IF EXISTS (SELECT TOP 1 1 FROM tblQuotationDetails WHERE ReferenceTableName = 'Inquiry' AND ReferenceDetailsId = @documentId)
			BEGIN

				SET @returnvalue = -1 

			END

		END

		IF(LOWER(@documentType) = 'quotationdetails')
		BEGIN

			IF EXISTS (SELECT TOP 1 1 FROM tblOrderDetails WHERE ReferenceTableName = 'Quotation' AND ReferenceDetailsId = @documentId)
			BEGIN

				SET @returnvalue = -1 

			END

		END

	END

	RETURN @returnvalue

	IF OBJECT_ID('tempdb.dbo.#EFFHT_TableName','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #EFFHT_TableName

	END

	IF OBJECT_ID('tempdb.dbo.#EFFHT_RecordCheck','U' ) IS NOT NULL
	BEGIN

		DROP TABLE #EFFHT_RecordCheck

	END
	
END
GO
