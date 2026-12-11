IF OBJECT_ID('dbo.SplitStringByDelimiter', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[SplitStringByDelimiter];
GO

CREATE PROCEDURE SplitStringByDelimiter
    @InputString NVARCHAR(MAX),
    @Delimiter NVARCHAR(MAX)
AS
BEGIN
    -- Declare variables
    DECLARE @Position INT, @Piece NVARCHAR(MAX), @StartIndex INT;
    DECLARE @Results TABLE (Value NVARCHAR(MAX));

    -- Initialize variables
    SET @StartIndex = 1;
    SET @Position = CHARINDEX(@Delimiter, @InputString);

    -- Loop through the input string and extract pieces
    WHILE @Position > 0
    BEGIN
        -- Extract the substring up to the delimiter
        SET @Piece = SUBSTRING(@InputString, @StartIndex, @Position - @StartIndex);
        INSERT INTO @Results (Value) VALUES (@Piece);

        -- Update the start index and search for the next delimiter
        SET @StartIndex = @Position + LEN(@Delimiter);
        SET @Position = CHARINDEX(@Delimiter, @InputString, @StartIndex);
    END

    -- Insert the last part of the string (after the final delimiter)
    IF @StartIndex <= LEN(@InputString)
    BEGIN
        SET @Piece = SUBSTRING(@InputString, @StartIndex, LEN(@InputString) - @StartIndex + 1);
        INSERT INTO @Results (Value) VALUES (@Piece);
    END

    -- Return the result
    SELECT Value FROM @Results
    WHERE ISNULL(Value, '') <> '' ;

END;
GO
