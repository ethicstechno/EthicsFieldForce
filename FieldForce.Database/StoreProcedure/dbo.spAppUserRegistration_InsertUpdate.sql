IF OBJECT_ID('dbo.spAppUserRegistration_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAppUserRegistration_InsertUpdate];
GO

CREATE Proc [dbo].[spAppUserRegistration_InsertUpdate]
(
 @pUserRegistrationId numeric (18,0) OUTPUT
,@pRegistredMobileNo varchar (50)
,@pUserId numeric (18,0)
,@pIsActive bit
,@pCustomerId varchar (50)
)
As
Begin

Declare @pCustomerRegistrationId int
Select @pCustomerRegistrationId=CustomerRegistrationId From FFMS_License..CustomerRegistration Where CustomerId=@pCustomerId

If @pUserId=0
Begin

	Insert into FFMS_License..UserRegistration 
	(
	 CustomerRegistrationId
	,RegistredMobileNo
	,RegistredUserId
	,IsActive
	,EntryDateTime
	)
	Select 
	 @pCustomerRegistrationId
	,@pRegistredMobileNo
	,@pUserId
	,@pIsActive
	,GetDate()

End
Else
Begin

	Update FFMS_License..UserRegistration Set RegistredMobileNo=@pRegistredMobileNo,IsActive=@pIsActive,EditDateTime=Getdate() 
	Where CustomerRegistrationId=@pCustomerRegistrationId and (RegistredUserId=@pUserId or RegistredMobileNo=@pRegistredMobileNo)

End



End

--exec spAppRegistrationGet '7777777777'
GO
