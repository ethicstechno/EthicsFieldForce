SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name='ECSP_DashboardFilterLookupSearch')
BEGIN
	DROP PROCEDURE ECSP_DashboardFilterLookupSearch
END
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardFilterLookupSearch]
(
    @SearchString NVARCHAR(250) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT 
        LookupSource AS Value,
        LookupSource AS Label,
        LookupSource AS [Text]
    FROM ControlSettingMaster WITH (NOLOCK)
    WHERE LookupSource IS NOT NULL 
      AND LookupSource <> ''
      AND (@SearchString IS NULL OR @SearchString = '' OR LookupSource LIKE '%' + @SearchString + '%')
    ORDER BY LookupSource ASC;
END
GO
