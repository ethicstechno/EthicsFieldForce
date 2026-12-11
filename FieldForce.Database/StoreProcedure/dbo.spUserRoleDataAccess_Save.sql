IF OBJECT_ID('dbo.spUserRoleDataAccess_Save', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spUserRoleDataAccess_Save];
GO

CREATE PROCEDURE [dbo].[spUserRoleDataAccess_Save]
(
    @pUserRoleId NUMERIC(18,0),
    @pReferenceTableId INT = 101,
    @pRecordIds NVARCHAR(MAX) = '',
    @pCreatedBy BIGINT = 0
)
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM dbo.UserRoleDataAccess
    WHERE UserRoleId = @pUserRoleId
      AND ReferenceTableId = @pReferenceTableId;

    IF ISNULL(LTRIM(RTRIM(@pRecordIds)), '') <> ''
    BEGIN
        INSERT INTO dbo.UserRoleDataAccess
        (
            UserRoleId,
            ReferenceTableId,
            ReferenceRecordId,
            IsActive,
            IsDeleted,
            CreatedByUserMasterId,
            CreatedDateTime
        )
        SELECT DISTINCT
            @pUserRoleId,
            @pReferenceTableId,
            TRY_CAST(LTRIM(RTRIM(value)) AS BIGINT),
            1,
            0,
            @pCreatedBy,
            GETDATE()
        FROM STRING_SPLIT(@pRecordIds, ',')
        WHERE TRY_CAST(LTRIM(RTRIM(value)) AS BIGINT) IS NOT NULL
          AND TRY_CAST(LTRIM(RTRIM(value)) AS BIGINT) > 0;
    END
END
GO
