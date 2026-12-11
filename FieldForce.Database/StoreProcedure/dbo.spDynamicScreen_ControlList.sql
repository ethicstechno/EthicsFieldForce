IF OBJECT_ID('dbo.spDynamicScreen_ControlList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicScreen_ControlList];
GO

Create Proc [dbo].[spDynamicScreen_ControlList]
(
@DynamicScreenSetupId  numeric (18,0)
)
As
Begin

	Select * From tblDynamicScreenControlList where DynamicScreenSetupId=@DynamicScreenSetupId

End
GO
