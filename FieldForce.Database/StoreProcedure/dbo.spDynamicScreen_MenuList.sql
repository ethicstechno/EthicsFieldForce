IF OBJECT_ID('dbo.spDynamicScreen_MenuList', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spDynamicScreen_MenuList];
GO

CREATE Proc [dbo].[spDynamicScreen_MenuList]
	(
	@pUserId int
	)
	As
	Begin

		Select 
		 DynamicScreenSetupId
		,DynamicScreenType
		,DynamicScreenName
		,ReportSetupId
		,ListingAPIName as APIName
		,ListingSPName as StoreProcedureName
		,ControlAPIName
		,ControlSPName
		,InsertUpdateAPIName
		,InsertUpdateSPName
		,DeleteAPIName
		,DeleteSPName
		,IconFilePath
		,'Outstanding Report' as ReportName
		,ReportGroupBy
		,Filter
		,DateOption
		,'' as ParameterString
		From tblDynamicScreenSetup RS Where DynamicScreenSetupId=-1

	End
GO
