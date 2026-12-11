IF OBJECT_ID('dbo.spAppRegistrationGet', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAppRegistrationGet];
GO

Create Proc [dbo].[spAppRegistrationGet]
(
@pRegistredMobileNo varchar (50)
)
as
Begin

	Select 
	 CR.CustomerRegistrationId
	,CR.CustomerName
	,CR.CustomerId
	,CR.NoofUsers
	,CR.APIHostingServer
	,'' as AppColourCode1
	,'' as AppColourCode2
	,CR.LogoFilePath
	,CR.LastSyncDateTime
	,CR.IsActive
	,UR.RegistredMobileNo
	From FFMS_License..UserRegistration UR
	Inner Join FFMS_License..CustomerRegistration CR on UR.CustomerRegistrationId=CR.CustomerRegistrationId
	Where UR.UserRegistrationId in (Select (UserRegistrationId) From FFMS_License..UserRegistration Where RegistredMobileNo=@pRegistredMobileNo and IsActive=1)
	
	
End

--exec spAppRegistrationGet '7777777777'
GO
