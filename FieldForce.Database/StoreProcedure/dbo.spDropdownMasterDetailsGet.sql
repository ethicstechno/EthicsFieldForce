IF OBJECT_ID('dbo.spDropdownMasterDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDropdownMasterDetailsGet];
GO

/*********************************************************************
SP Name		: EXEC spDropdownMasterDetailsGet ''
Created By	: Goletar.Nikunj
Create On	: 2024-12-06
Modified By : 
Modified On : 
Description : Get  Dropdown Record
**********************************************************************/
CREATE PROCEDURE spDropdownMasterDetailsGet
(
	@dropdownName VARCHAR(200) = '', 
	@pParameterString VARCHAR(1000) = ''
)

--WITH ENCRYPTION
AS
BEGIN
	
	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED
	DECLARE @l_Query varchar(8000) = ''

	SET @l_Query = '
	SELECT 
		DDM.DropdownMasterId,
		DDM.DropdownName,
		DDMD.DropdownMasterDetailsId,
		DDMD.DropdownKeyId,
		DDMD.DropdownValue,
		DDMD.ParentDropdownMasterDetailsId,
		DDMD.IsActive
	FROM DropdownMaster DDM
	INNER JOIN DropdownMasterDetails DDMD
	ON DDMD.DropdownMasterId = DDM.DropdownMasterId	
	AND DDM.DropdownName = ''' + @dropdownName + ''''

	IF ( LTRIM(RTRIM(@pParameterString)) <> '')
	BEGIN

		SET @l_Query = @l_Query + ' AND ' + @pParameterString

	END
		
	EXEC (@l_Query)

END
GO
