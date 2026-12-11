IF OBJECT_ID('dbo.spDealerDetailsGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDealerDetailsGet];
GO

CREATE PROCEDURE spDealerDetailsGet
(
    @pPageNo INT = 0, -- 0 means all records
    @pEntryDateTime VARCHAR(80) = NULL,
    @pUpdateDateTime VARCHAR(80) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    DECLARE @entryDate DATETIME = NULL;
    DECLARE @updateDate DATETIME = NULL;

    IF (ISDATE(@pEntryDateTime) = 1)
        SET @entryDate = CONVERT(DATETIME, @pEntryDateTime, 121);

    IF (ISDATE(@pUpdateDateTime) = 1) 
        SET @updateDate = CONVERT(DATETIME, @pUpdateDateTime, 121);

    IF (@pPageNo = 0)
    BEGIN
        -- Return all records
        SELECT 
            a.AccountMasterId        AS Id,
            a.AccountName            AS DealerName,
            c.CategoryName           AS ShowroomType,
            a.Address                AS Address,
            ci.CityName              AS City,
            s.StateName              AS State,
            co.CountryName           AS Country,
            a.PinCode                AS Pincode,
            a.Email                  AS Email,
            a.ContactPersonPhoneNo   AS PhoneNumber,
            a.Latitude               AS Latitude,
            a.Longitude              AS Longitude,
            a.Location               AS Location,
            CONVERT(VARCHAR(23), a.CreateDateTime, 121) AS EntryDatetime,
            CONVERT(VARCHAR(23), a.UpdateDateTime, 121) AS EditDatetime
        FROM tblAccountMaster a
        LEFT JOIN tblCategoryMaster c ON a.CategoryMasterId = c.CategoryMasterId
        LEFT JOIN tblCityMaster ci ON a.CityId = ci.CityID
        LEFT JOIN tblStateMaster s ON ci.StateID = s.StateID
        LEFT JOIN tblCountryMaster co ON s.CountryID = co.CountryID
        WHERE 
            (@entryDate IS NULL OR (a.CreateDateTime < @entryDate AND a.CreateDateTime IS NOT NULL))
            AND
            (@updateDate IS NULL OR (a.UpdateDateTime < @updateDate AND a.UpdateDateTime IS NOT NULL))
        ORDER BY a.AccountMasterId;
    END
    ELSE
    BEGIN
        -- Pagination: 20 records per page
        DECLARE @Offset INT = (@pPageNo - 1) * 20;

        SELECT 
            a.AccountMasterId        AS Id,
            a.AccountName            AS DealerName,
            c.CategoryName           AS ShowroomType,
            a.Address                AS Address,
            ci.CityName              AS City,
            s.StateName              AS State,
            co.CountryName           AS Country,
            a.PinCode                AS Pincode,
            a.Email                  AS Email,
            a.ContactPersonPhoneNo   AS PhoneNumber,
            a.Latitude               AS Latitude,
            a.Longitude              AS Longitude,
            a.Location               AS Location,
            CONVERT(VARCHAR(23), a.CreateDateTime, 121) AS EntryDatetime,
            CONVERT(VARCHAR(23), a.UpdateDateTime, 121) AS EditDatetime
        FROM tblAccountMaster a
        LEFT JOIN tblCategoryMaster c ON a.CategoryMasterId = c.CategoryMasterId
        LEFT JOIN tblCityMaster ci ON a.CityId = ci.CityID
        LEFT JOIN tblStateMaster s ON ci.StateID = s.StateID
        LEFT JOIN tblCountryMaster co ON s.CountryID = co.CountryID
        WHERE 
            (@entryDate IS NULL OR (a.CreateDateTime < @entryDate AND a.CreateDateTime IS NOT NULL))
            AND
            (@updateDate IS NULL OR (a.UpdateDateTime < @updateDate AND a.UpdateDateTime IS NOT NULL))
        ORDER BY a.AccountMasterId
        OFFSET @Offset ROWS
        FETCH NEXT 20 ROWS ONLY;
    END

    SET NOCOUNT OFF;
END
GO
