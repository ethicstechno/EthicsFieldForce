IF OBJECT_ID('dbo.ECSP_Report_OrderSummary', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[ECSP_Report_OrderSummary];
GO

CREATE PROCEDURE [dbo].[ECSP_Report_OrderSummary]
    @DateFrom   DATETIME      = NULL,
    @DateTo     DATETIME      = NULL,
    @SearchText NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 200
        O.OrderId                                                AS [Order ID],
        CONVERT(VARCHAR(10), O.OrderDate, 105)                   AS [Order Date],
        ISNULL(AM.AccountName, '-')                              AS [Party Name],
        CAST(ISNULL(OD.TotalAmount, 0) AS DECIMAL(18, 2))        AS [Amount],
        CASE O.StatusId WHEN 2 THEN 'Completed' WHEN 1 THEN 'Pending' ELSE 'Raised' END AS [Status]
    FROM dbo.tblOrder O WITH (NOLOCK)
    LEFT JOIN (
        SELECT OrderId, SUM(Amount) AS TotalAmount
        FROM dbo.tblOrderDetails WITH (NOLOCK)
        WHERE ISNULL(IsActive, 1) = 1
        GROUP BY OrderId
    ) OD ON OD.OrderId = O.OrderId
    LEFT JOIN dbo.tblAccountMaster AM WITH (NOLOCK)
        ON AM.AccountMasterId = O.AccountMasterId
    WHERE ISNULL(O.IsActive, 1) = 1
      AND (@DateFrom IS NULL OR CAST(O.OrderDate AS DATE) >= CAST(@DateFrom AS DATE))
      AND (@DateTo   IS NULL OR CAST(O.OrderDate AS DATE) <= CAST(@DateTo AS DATE))
      AND (
            ISNULL(@SearchText, '') = ''
            OR AM.AccountName LIKE '%' + @SearchText + '%'
            OR CAST(O.OrderId AS VARCHAR(20)) LIKE '%' + @SearchText + '%'
          )
    ORDER BY O.OrderId DESC;
END
GO
