SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'ECSP_DashboardWidget_WorldMap')
    DROP PROCEDURE dbo.ECSP_DashboardWidget_WorldMap;
GO

CREATE PROCEDURE [dbo].[ECSP_DashboardWidget_WorldMap]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ISNULL(CM.CountryName, 'India') AS CountryName,
        CM.CountryId,
        COUNT(DISTINCT AM.AccountMasterId) AS Value
    FROM dbo.tblAccountMaster AM WITH (NOLOCK)
    INNER JOIN dbo.tblCityMaster CT WITH (NOLOCK) ON CT.CityId = AM.CityId
    INNER JOIN dbo.tblStateMaster SM WITH (NOLOCK) ON SM.StateID = CT.StateID
    INNER JOIN dbo.tblCountryMaster CM WITH (NOLOCK) ON CM.CountryID = SM.CountryID
    WHERE ISNULL(AM.IsActive, 1) = 1
    GROUP BY CM.CountryName, CM.CountryId
    ORDER BY Value DESC;
END
GO
