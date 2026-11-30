USE [EthicsConnect_Test]
GO
/****** Object:  StoredProcedure [dbo].[sp_GenericReportTemplate_Sample]    Script Date: 28-09-2026 03:09:53 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER PROCEDURE [dbo].[sp_GenericReportTemplate_Sample]
    @searchString      VARCHAR(MAX) = '',
    @pageIndex         INT = 1,
    @pageSize          INT = 0,
    @formId            INT = NULL,
    @userMasterId      INT = NULL,
    @userRoleId        INT = NULL,
    @sortBy            VARCHAR(50) = '',
    @sortDirection     VARCHAR(10) = 'ASC',
    @filterCriteria    VARCHAR(MAX) = '',
    @otherCriteria     VARCHAR(MAX) = '',
    @componentTitle    VARCHAR(200) = '',
    @groupBy           VARCHAR(200) = 'DefaultWise',
    @drilldownCritarea VARCHAR(MAX) = ''
AS
BEGIN
    SET NOCOUNT ON;

    /* =========================================================================
       STEP 0: Parameter Sanitization & Defaults
    ========================================================================= */
    SET @searchString = ISNULL(TRIM(@searchString), '');
    SET @sortBy = ISNULL(TRIM(@sortBy), '');
    SET @sortDirection = ISNULL(UPPER(TRIM(@sortDirection)), 'ASC');
    IF @sortDirection NOT IN ('ASC', 'DESC') SET @sortDirection = 'ASC';

    IF ISNULL(@pageIndex, 0) < 1 SET @pageIndex = 1;
    IF ISNULL(@pageSize, 0) < 1 SET @pageSize = 10;

    DECLARE @offset INT = (@pageIndex - 1) * @pageSize;

    /* =========================================================================
       STEP 1: [DEVELOPER CUSTOM QUERY WITH HTML FORMATTING & CELLCOLOR]
    ========================================================================= */
    DROP TABLE IF EXISTS #Report;

    SELECT
        SR.ServiceRequestId,

        -- ★ [ADDED]: Background Hex Color Field for Grid / Table
        CASE 
            WHEN SRS.ValueName LIKE '%Close%' OR SRS.ValueName LIKE '%Resolved%' OR SRS.ValueName LIKE '%Complete%'
                THEN '#DCFCE7' -- Soft Green (Resolved/Closed)
            WHEN SRS.ValueName LIKE '%Progress%' OR SRS.ValueName LIKE '%Assign%' OR SRS.ValueName LIKE '%Allocat%'
                THEN '#DBEAFE' -- Soft Blue (In Progress)
            WHEN SRS.ValueName LIKE '%Pending%' OR SRS.ValueName LIKE '%Hold%' OR SRS.ValueName LIKE '%Wait%'
                THEN '#FEF3C7' -- Soft Amber (Pending)
            WHEN SRS.ValueName LIKE '%Cancel%' OR SRS.ValueName LIKE '%Reject%'
                THEN '#FEE2E2' -- Soft Red (Cancelled/Rejected)
            ELSE '#FFFFFF'     -- Default White
        END AS CellColor,

        -- 1. Request No (Clickable/Blue Accent Link Look)
        '<span style="color:#2563EB; font-weight:700; text-decoration:none; font-family:monospace; font-size:13px;">' 
            + ISNULL(SR.RequestNo, '-') + '</span>' AS RequestNo,

        CTM.CategoryName,
        
        -- 2. Service Request Type (Badge Tag)
        '<span style="background-color:#F1F5F9; color:#475569; padding:3px 8px; border-radius:6px; font-size:11px; font-weight:600; border:1px solid #E2E8F0; display:inline-block;">' 
            + ISNULL(SRT.ValueName, '-') + '</span>' AS [Type],

        -- 3. Aging (Gradient Pills: Red >=90, Amber >=60, Green <60)
        CASE 
            WHEN DATEDIFF(DAY, SR.DocumentDate, GETDATE()) >= 90 
                THEN '<span style="background-color:#FEE2E2; color:#DC2626; border:1px solid #FECACA; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">&#9888; ' + CAST(DATEDIFF(DAY, SR.DocumentDate, GETDATE()) AS VARCHAR(10)) + ' Days</span>'
            WHEN DATEDIFF(DAY, SR.DocumentDate, GETDATE()) >= 60 
                THEN '<span style="background-color:#FEF3C7; color:#D97706; border:1px solid #FDE68A; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">&#9203; ' + CAST(DATEDIFF(DAY, SR.DocumentDate, GETDATE()) AS VARCHAR(10)) + ' Days</span>'
            ELSE 
                '<span style="background-color:#DCFCE7; color:#16A34A; border:1px solid #BBF7D0; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px;">&#10003; ' + CAST(DATEDIFF(DAY, SR.DocumentDate, GETDATE()) AS VARCHAR(10)) + ' Days</span>'
        END AS Aging,

        -- 4. Warranty Status (Green vs Rose Pill Badge)
        CASE 
            WHEN SR.IsUnderWarranty = 1 
                THEN '<span style="background-color:#ECFDF5; color:#047857; border:1px solid #A7F3D0; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#10004; In Warranty</span>'
            ELSE 
                '<span style="background-color:#FFF1F2; color:#BE123C; border:1px solid #FECDD3; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#10008; Out Of Warranty</span>'
        END AS [Warranty Status],

        -- 5. Status (Multi-Color Badge depending on status value)
        CASE 
            WHEN SRS.ValueName LIKE '%Close%' OR SRS.ValueName LIKE '%Resolved%' OR SRS.ValueName LIKE '%Complete%'
                THEN '<span style="background-color:#DCFCE7; color:#15803D; border:1px solid #86EFAC; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#9679; ' + SRS.ValueName + '</span>'
            WHEN SRS.ValueName LIKE '%Progress%' OR SRS.ValueName LIKE '%Assign%' OR SRS.ValueName LIKE '%Allocat%'
                THEN '<span style="background-color:#DBEAFE; color:#1D4ED8; border:1px solid #93C5FD; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#9679; ' + SRS.ValueName + '</span>'
            WHEN SRS.ValueName LIKE '%Pending%' OR SRS.ValueName LIKE '%Hold%' OR SRS.ValueName LIKE '%Wait%'
                THEN '<span style="background-color:#FEF3C7; color:#B45309; border:1px solid #FCD34D; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#9679; ' + SRS.ValueName + '</span>'
            WHEN SRS.ValueName LIKE '%Cancel%' OR SRS.ValueName LIKE '%Reject%'
                THEN '<span style="background-color:#FEE2E2; color:#B91C1C; border:1px solid #FCA5A5; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#9679; ' + SRS.ValueName + '</span>'
            ELSE 
                '<span style="background-color:#F3F4F6; color:#374151; border:1px solid #E5E7EB; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:700; display:inline-block;">&#9679; ' + SRS.ValueName + '</span>'
        END AS [Status],

        FORMAT(SR.CreatedDateTime, 'dd/MM/yyyy HH:mm') AS [Created Date],
        FORMAT(SRR.VisitEndDateTime, 'dd/MM/yyyy HH:mm') AS [Resolved Date],
        FORMAT(SRC.ClosureDateTime, 'dd/MM/yyyy HH:mm') AS [Closed By ASI Date],
        FORMAT(SRF.FeedbackDateTime, 'dd/MM/yyyy HH:mm') AS [Feedback Date],

        -- 6. Is Resolved Remotely (Yes / No Tag)
        CASE 
            WHEN SR.IsResolvedRemotely = 1 
                THEN '<span style="background-color:#EFF6FF; color:#1E40AF; border:1px solid #BFDBFE; padding:2px 7px; border-radius:4px; font-size:11px; font-weight:700;">Yes</span>' 
            ELSE 
                '<span style="background-color:#F9FAFB; color:#6B7280; border:1px solid #E5E7EB; padding:2px 7px; border-radius:4px; font-size:11px; font-weight:600;">No</span>' 
        END AS IsResolvedRemotely,

        -- 7. Customer Name (Bold Dark Styling)
        '<span style="color:#111827; font-weight:600;">' + 
            CASE WHEN ISNULL(SR.PartyAccountMasterId,0) > 0 THEN AM.AccountName ELSE L.OrganizationName END 
        + '</span>' AS CustomerName,

        -- 8. Phone Number (Phone Icon / Styled Text)
        CASE 
            WHEN COALESCE(AM.PrimaryPhone, L.PrimaryPhoneNo) IS NOT NULL 
                THEN '<span style="color:#0369A1; font-family:monospace; font-size:12px; font-weight:600;">&#128222; ' + COALESCE(AM.PrimaryPhone, L.PrimaryPhoneNo) + '</span>'
            ELSE '-'
        END AS PrimaryPhoneNo,

        CASE WHEN ISNULL(SR.SiteAddressMasterId,0) > 0 THEN SCT.CityName
             WHEN ISNULL(SR.SiteAddressMasterId,0) = 0 AND ISNULL(SR.PartyAccountMasterId,0) > 0 THEN ACT.CityName
             ELSE LCT.CityName END AS CityName,
        CASE WHEN ISNULL(SR.SiteAddressMasterId,0) > 0 THEN SST.StateName
             WHEN ISNULL(SR.SiteAddressMasterId,0) = 0 AND ISNULL(SR.PartyAccountMasterId,0) > 0 THEN AST.StateName
             ELSE LST.StateName END AS StateName,
        CASE WHEN ISNULL(SR.SiteAddressMasterId,0) > 0 THEN SA.PinCode
             WHEN ISNULL(SR.SiteAddressMasterId,0) = 0 AND ISNULL(SR.PartyAccountMasterId,0) > 0 THEN AM.PinCode
             ELSE L.PinCode END AS PinCode,

        PM.ProductName,
        PM.[Description] AS AlternateName,
        SR.ProductSerialNo,
        WR.PartyInvoiceNo,
        WR.PartyInvoiceDate,
        WR.SecondaryCustomerInvoiceNo,
        WR.SecondaryCustomerInvoiceDate,
        WR.WarrantyEndDate,
        DAM.AccountName AS DealerName,
        Tech.TechnicianName,
        FORMAT(Tech.AssignementTime, 'dd/MM/yyyy HH:mm') AS [Assignement Date],
        COALESCE(AsgBy.ASIName, TerrCity.ASIName, TerrState.ASIName) AS [ASI Name],

        -- 9. Total Visits (Count Bubble)
        CASE 
            WHEN Visit.TotalVisits > 0 
                THEN '<span style="background-color:#EEF2FF; color:#4338CA; border:1px solid #C7D2FE; padding:2px 8px; border-radius:6px; font-weight:700; font-size:12px; display:inline-block;">' + CAST(Visit.TotalVisits AS VARCHAR(10)) + ' Visits</span>'
            ELSE '<span style="color:#9CA3AF; font-size:12px;">0</span>'
        END AS TotalVisits,

        Visit.TravelKms,

        -- 10. Ratings (Customer Rating & Tech Rating with Gold Star ★)
        CASE 
            WHEN SRF.ServiceRatingByCustomer IS NOT NULL 
                THEN '<span style="background-color:#FEF9C3; color:#854D0E; border:1px solid #FDE047; padding:2px 6px; border-radius:5px; font-weight:700; font-size:12px;">&#9733; ' + CAST(SRF.ServiceRatingByCustomer AS VARCHAR(5)) + '/5</span>'
            ELSE '-'
        END AS ServiceRatingByCustomer,

        SRF.ServiceFeedbackByCustomer,

        CASE 
            WHEN SRF.TechnicianRatingByCustomer IS NOT NULL 
                THEN '<span style="background-color:#FEF9C3; color:#854D0E; border:1px solid #FDE047; padding:2px 6px; border-radius:5px; font-weight:700; font-size:12px;">&#9733; ' + CAST(SRF.TechnicianRatingByCustomer AS VARCHAR(5)) + '/5</span>'
            ELSE '-'
        END AS TechnicianRatingByCustomer,

        SRF.TechnicianFeedbackByCustomer,

        -- 11. ReOpen Recommended (Alert Highlight)
        CASE 
            WHEN SRF.IsReOpenRecommended = 1 
                THEN '<span style="background-color:#FEE2E2; color:#991B1B; border:1px solid #F87171; padding:2px 7px; border-radius:4px; font-weight:700; font-size:11px;">&#9888; Reopen Req.</span>'
            ELSE 
                '<span style="background-color:#F3F4F6; color:#6B7280; padding:2px 7px; border-radius:4px; font-size:11px;">No</span>'
        END AS IsReOpenRecommended,

        SRF.ReOpenReason
    INTO #Report
    FROM ServiceRequest SR
    INNER JOIN CategoryMaster CTM ON SR.CategoryMasterId = CTM.CategoryMasterId
    INNER JOIN LookupValue SRT ON SR.ServiceRequestTypeLKVId = SRT.ValueSeqNo AND SRT.LookupTypeId = 50006
    INNER JOIN LookupValue SRS ON SR.StatusLKVId = SRS.ValueSeqNo AND SRS.LookupTypeId = 40026
    INNER JOIN CompanyMaster Comp ON SR.CompanyMasterId = Comp.CompanyMasterId
    INNER JOIN BranchMaster BM ON SR.BranchMasterId = BM.BranchMasterId
    INNER JOIN DivisionMaster DM ON SR.DivisionMasterId = DM.DivisionMasterId
    LEFT JOIN ServiceVisit SRR ON SR.ServiceRequestId = SRR.ServiceRequestId AND SRR.StatusLKVId = 9 AND SRR.IsDeleted = 0
    LEFT JOIN ServiceRequestClosure SRC ON SR.ServiceRequestId = SRC.ServiceRequestId AND SRC.IsDeleted = 0
    LEFT JOIN ServiceRequestFeedback SRF ON SR.ServiceRequestId = SRF.ServiceRequestId AND SRF.IsDeleted = 0
    LEFT JOIN AccountMaster AM ON SR.PartyAccountMasterId = AM.AccountMasterId
    LEFT JOIN AccountAddress SA ON SR.SiteAddressMasterId = SA.AccountAddressId
    LEFT JOIN [Lead] L ON SR.LeadId = L.LeadId
    LEFT JOIN CityMaster SCT ON SA.CityMasterId = SCT.CityMasterId
    LEFT JOIN CityMaster ACT ON AM.CityMasterId = ACT.CityMasterId
    LEFT JOIN CityMaster LCT ON L.CityMasterId = LCT.CityMasterId
    LEFT JOIN StateMaster SST ON SA.StateMasterId = SST.StateMasterId
    LEFT JOIN StateMaster AST ON AM.StateMasterId = AST.StateMasterId
    LEFT JOIN StateMaster LST ON L.StateMasterId = LST.StateMasterId
    LEFT JOIN ProductMaster PM ON SR.ProductMasterId = PM.ProductMasterId
    LEFT JOIN WarrantyRegistration WR ON SR.WarrantyRegistrationId = WR.WarrantyRegistrationId
    LEFT JOIN AccountMaster DAM ON WR.PartyAccountMasterId = DAM.AccountMasterId
    LEFT JOIN (
        SELECT
            SA2.ServiceRequestId,
            STRING_AGG(um.FirstName + ' ' + um.LastName, ', ') AS TechnicianName,
            MIN(SA2.CreatedDateTime) AS AssignementTime
        FROM ServiceAssignment SA2
        LEFT JOIN UserMaster um ON SA2.AssignedUserMasterId = um.UserMasterId
        GROUP BY SA2.ServiceRequestId
    ) AS Tech ON SR.ServiceRequestId = Tech.ServiceRequestId
    LEFT JOIN (
        SELECT
            SO.ServiceRequestId,
            STRING_AGG(CN.NatureName, ',')    AS ComplaintNature,
            STRING_AGG(D.DefectName, ',')     AS Defect,
            STRING_AGG(R.ResolutionName, ',') AS Resolution
        FROM ServiceObservation SO
        LEFT JOIN ComplaintNature CN ON SO.ComplaintNatureId = CN.ComplaintNatureId
        LEFT JOIN Defect D ON SO.DefectId = D.DefectId
        LEFT JOIN Resolution R ON SO.ResolutionId = R.ResolutionId
        GROUP BY SO.ServiceRequestId
    ) AS Observation ON SR.ServiceRequestId = Observation.ServiceRequestId
    LEFT JOIN (
        SELECT
            ServiceRequestId,
            COUNT(ServiceVisitId) AS TotalVisits,
            STRING_AGG(TotalTravelDistanceKM, ',') AS TravelKms
        FROM ServiceVisit
        WHERE IsDeleted = 0
        GROUP BY ServiceRequestId
    ) AS Visit ON SR.ServiceRequestId = Visit.ServiceRequestId
    CROSS APPLY (
        SELECT
            CASE WHEN ISNULL(SR.SiteAddressMasterId,0) > 0 THEN SA.CityMasterId
                 WHEN ISNULL(SR.PartyAccountMasterId,0) > 0 THEN AM.CityMasterId
                 ELSE L.CityMasterId END AS CityMasterId,
            CASE WHEN ISNULL(SR.SiteAddressMasterId,0) > 0 THEN SA.StateMasterId
                 WHEN ISNULL(SR.PartyAccountMasterId,0) > 0 THEN AM.StateMasterId
                 ELSE L.StateMasterId END AS StateMasterId
    ) AS Loc
    OUTER APPLY (
        SELECT STRING_AGG(N.ASIName, ', ') AS ASIName
        FROM (
            SELECT DISTINCT UMA.FirstName + ' ' + UMA.LastName AS ASIName
            FROM ServiceAssignment SAB
            INNER JOIN UserMaster UMA ON SAB.AssignedByUserMasterId = UMA.UserMasterId
            WHERE SAB.ServiceRequestId = SR.ServiceRequestId
              AND SAB.AssignedByUserMasterId > 0
        ) N
    ) AS AsgBy
    OUTER APPLY (
        SELECT STRING_AGG(N.ASIName, ', ') AS ASIName
        FROM (
            SELECT DISTINCT UMT.FirstName + ' ' + UMT.LastName AS ASIName
            FROM UserMaster UMT
            INNER JOIN UserTerritory UT ON UMT.UserMasterId = UT.UserMasterId
            WHERE UMT.UserRoleId = 8
              AND ISNULL(Loc.CityMasterId,0) > 0
              AND UT.CityMasterId = Loc.CityMasterId
        ) N
    ) AS TerrCity
    OUTER APPLY (
        SELECT STRING_AGG(N.ASIName, ', ') AS ASIName
        FROM (
            SELECT DISTINCT UMS.FirstName + ' ' + UMS.LastName AS ASIName
            FROM UserMaster UMS
            INNER JOIN UserTerritory UTS ON UMS.UserMasterId = UTS.UserMasterId
            WHERE UMS.UserRoleId = 8
              AND ISNULL(Loc.StateMasterId,0) > 0
              AND UTS.StateMasterId = Loc.StateMasterId
              AND ISNULL(UTS.CityMasterId,0) = 0
        ) N
    ) AS TerrState
    WHERE SR.IsDeleted = 0;

    /* =========================================================================
       STEP 2: AUTOMATIC SEARCHING (Direct DELETE on #Report)
    ========================================================================= */
    IF @searchString <> ''
    BEGIN
        DECLARE @searchCondition NVARCHAR(MAX) = N'';

        SELECT @searchCondition = STRING_AGG(
            CAST('ISNULL(CAST(' + QUOTENAME(c.name) + ' AS VARCHAR(MAX)), '''') LIKE ''%' + REPLACE(@searchString, '''', '''''') + '%''' AS NVARCHAR(MAX)),
            ' OR '
        )
        FROM tempdb.sys.columns c
        INNER JOIN tempdb.sys.types t ON c.user_type_id = t.user_type_id
        WHERE c.object_id = OBJECT_ID('tempdb..#Report')
          AND t.name NOT IN ('image', 'varbinary', 'timestamp', 'xml', 'geography', 'geometry');

        IF ISNULL(@searchCondition, '') <> ''
        BEGIN
            DECLARE @deleteSql NVARCHAR(MAX) = N'
                DELETE FROM #Report 
                WHERE NOT (' + @searchCondition + N');';

            EXEC sp_executesql @deleteSql;
        END
    END

    /* =========================================================================
       STEP 3: AUTOMATIC SORTING & PAGINATION
    ========================================================================= */
    DECLARE @actualSortColumn NVARCHAR(200) = N'';
    DECLARE @baseCols NVARCHAR(MAX) = N'';

    SELECT TOP 1 @actualSortColumn = QUOTENAME(name)
    FROM tempdb.sys.columns
    WHERE object_id = OBJECT_ID('tempdb..#Report')
      AND (
          LOWER(REPLACE(name, ' ', '')) = LOWER(REPLACE(@sortBy, ' ', ''))
          OR LOWER(name) = LOWER(@sortBy)
      );

    IF ISNULL(@actualSortColumn, '') = ''
    BEGIN
        SELECT TOP 1 @actualSortColumn = QUOTENAME(name)
        FROM tempdb.sys.columns
        WHERE object_id = OBJECT_ID('tempdb..#Report')
        ORDER BY column_id;
    END

    SELECT @baseCols = STRING_AGG(CAST(QUOTENAME(name) AS NVARCHAR(MAX)), ',')
                       WITHIN GROUP (ORDER BY column_id)
    FROM tempdb.sys.columns
    WHERE object_id = OBJECT_ID('tempdb..#Report');

    DECLARE @finalSql NVARCHAR(MAX) = N'
        SELECT 
            COUNT(*) OVER() AS TotalCount,
            ' + @baseCols + N'
        FROM #Report
        ORDER BY ' + @actualSortColumn + N' ' + @sortDirection + N'
        OFFSET ' + CAST(@offset AS NVARCHAR(20)) + N' ROWS
        FETCH NEXT ' + CAST(@pageSize AS NVARCHAR(20)) + N' ROWS ONLY;';

    EXEC sp_executesql @finalSql;

    /* Cleanup Temp Table */
    DROP TABLE IF EXISTS #Report;
END
