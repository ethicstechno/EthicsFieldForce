SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF EXISTS (SELECT 1 FROM sys.objects WHERE type = 'P' AND name = 'spHeaderUDF_InsertUpdate')
BEGIN
	DROP PROCEDURE [dbo].[spHeaderUDF_InsertUpdate]
END
GO

CREATE PROCEDURE [dbo].[spHeaderUDF_InsertUpdate]
    @TableName VARCHAR(200),
    @KeyColumnName VARCHAR(100),
    @KeyId NUMERIC(18, 0),
    @UdfColumns NVARCHAR(MAX),
    @UdfValues NVARCHAR(MAX),
    @UdfUpdateValues NVARCHAR(MAX),
    @UserId NUMERIC(18, 0) = 1
AS
BEGIN
    SET NOCOUNT ON;

    IF NULLIF(@TableName, '') IS NULL OR NULLIF(@UdfColumns, '') IS NULL
        RETURN;

    DECLARE @UdfTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDF');
    DECLARE @UdfHistTable NVARCHAR(256) = QUOTENAME(@TableName + 'UDFHistory');
    DECLARE @Sql NVARCHAR(MAX);

    IF OBJECT_ID('dbo.' + @TableName + 'UDF', 'U') IS NULL
        RETURN;

    -- Save audit history if row exists
    IF OBJECT_ID('dbo.' + @TableName + 'UDFHistory', 'U') IS NOT NULL
    BEGIN
        SET @Sql = N'INSERT INTO dbo.' + @UdfHistTable + N' SELECT * FROM dbo.' + @UdfTable + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId;';
        EXEC sp_executesql @Sql, N'@KeyId NUMERIC(18,0)', @KeyId = @KeyId;
    END

    SET @Sql = N'
    IF EXISTS (SELECT 1 FROM dbo.' + @UdfTable + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId)
    BEGIN
        UPDATE dbo.' + @UdfTable + N' SET ' + @UdfUpdateValues + N' WHERE ' + QUOTENAME(@KeyColumnName) + N' = @KeyId;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.' + @UdfTable + N' (' + QUOTENAME(@KeyColumnName) + N', ' + @UdfColumns + N')
        VALUES (@KeyId, ' + @UdfValues + N');
    END';

    EXEC sp_executesql @Sql, N'@KeyId NUMERIC(18,0)', @KeyId = @KeyId;
END
GO
