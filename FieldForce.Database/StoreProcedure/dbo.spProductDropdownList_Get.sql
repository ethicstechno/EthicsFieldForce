IF OBJECT_ID('dbo.spProductDropdownList_Get', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spProductDropdownList_Get];
GO

CREATE PROCEDURE spProductDropdownList_Get
(
    @pUserId int = 0,
    @pParameterString VARCHAR(1000) = ''
)
AS
BEGIN
    -- Product List
    SELECT 
          ProductId AS DropdownKeyId,
          ProductGroup AS DropdownValue,
          'ProductList Name' AS HeaderName
    FROM Munim001..XXtblProduct;

    -- Size List
    SELECT    
        ProductSize AS DropdownKeyId,
        ProductSize AS DropdownValue,
        'Size List Name' AS HeaderName
    FROM Munim001..XXtblProduct;

    -- Design List
    SELECT      
        ProductDesign AS DropdownKeyId,
        ProductDesign AS DropdownValue,
        'Design List Name' AS HeaderName
    FROM Munim001..XXtblProduct;

    -- Grade List
    SELECT       
        ProductGrade AS DropdownKeyId,
        ProductGrade AS DropdownValue,
        'Grade List Name' AS HeaderName
    FROM Munim001..XXtblProduct;

    -- Series List
    SELECT       
        ProductSeries AS DropdownKeyId,
        ProductSeries AS DropdownValue,
        'Series List Name' AS HeaderName
    FROM Munim001..XXtblProduct;
END;
GO
