IF OBJECT_ID('dbo.ECSP_ControlSettingLookupCodeSearch', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ECSP_ControlSettingLookupCodeSearch];
GO

CREATE PROCEDURE [dbo].[ECSP_ControlSettingLookupCodeSearch]
(
    @SearchString NVARCHAR(250) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT 
        FieldName AS Value,
        FieldName AS Label,
        FieldName AS [Text]
    FROM ControlSettingMaster WITH (NOLOCK)
    WHERE LookupSource = 'LookupOptions'
      AND FieldName IS NOT NULL 
      AND FieldName <> ''
      AND (@SearchString IS NULL OR @SearchString = '' OR FieldName LIKE '%' + @SearchString + '%')
    ORDER BY FieldName ASC;
END
GO
