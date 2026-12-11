IF OBJECT_ID('dbo.spAccountMaster_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spAccountMaster_InsertUpdate];
GO

CREATE PROCEDURE [dbo].[spAccountMaster_InsertUpdate]
(
 -- Add the parameters for the stored procedure here  
	@pAccountMasterId numeric(18, 0)
   ,@pCategoryMasterId numeric(18, 0)
   ,@pAccountName varchar (100)
   ,@pAddress varchar (250)
   ,@pPinCode numeric(18, 0)
   ,@pCityId numeric(18, 0)
   ,@pPhoneNo varchar (15)
   ,@pEmail varchar (50)
   ,@pContactPersonName varchar (50)
   ,@pContactPersonPhoneNo varchar (15)
   ,@pContactPersonEmail varchar (50)
   ,@pParentAccountMasterId numeric(18, 0)
   ,@pHandledByUserId numeric(18, 0)
   ,@pRemarks varchar (500)
   ,@pLatitude	decimal (8,6)
   ,@pLongitude	decimal (9,6)
   ,@pLocation	varchar (300)
   ,@pUserId numeric(18, 0)
   ,@pDDMRegionId numeric(18,0) = 0
   ,@pDDMIndustryTypeId numeric(18,0) = 0
   ,@pDDMReferenceSourceId numeric(18,0) =0
   ,@pFilePath1 varchar(500) = null
   ,@pFilePath2 varchar(500) = null
   ,@pFilePath3 varchar(500) = null
   ,@pFilePath4 varchar(500) = null
   ,@pParameterString varchar(1000) = null
   ,@pSourceFormId bigint = 204
   ,@pReturnValue INT OUT
)   
AS  
BEGIN  
  
	SET NOCOUNT ON;  
   
   SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

   SET @pReturnValue = 0

	if @pAccountName = '' 
	BEGIN
		RAISERROR('Account Name is required',16,1);
	END

	if @pAddress = '' 
	BEGIN
		RAISERROR('Address is required',16,1);
	END

	if @pCategoryMasterId = 0 
	BEGIN
		RAISERROR('Category is required',16,1);
	END

	if @pCityId = 0 
	BEGIN
		RAISERROR('City is required',16,1);
	END

	if @pDDMRegionId = 0 
	BEGIN
		RAISERROR('Region is required',16,1);
	END

	if @pDDMIndustryTypeId = 0 
	BEGIN
		RAISERROR('Industry Type is required',16,1);
	END

	if @pDDMReferenceSourceId= 0 
	BEGIN
		RAISERROR('Reference Source is required',16,1);
	END

	if (@pPhoneNo = '' and @pContactPersonPhoneNo='')
	BEGIN
		RAISERROR('Phone No is required',16,1);
	END

	If (@pContactPersonPhoneNo='')
	BEGIN
		RAISERROR('Contact Person Phone No is required',16,1);
	END

	If (@pContactPersonName='')
	BEGIN
		RAISERROR('Contact Person Name No is required',16,1);
	END

	if (@pPhoneNo <> '' and Len(@pPhoneNo)<>10)
	BEGIN
		RAISERROR('Phone No length must be 10 digits',16,1);
	END

	if (@pContactPersonPhoneNo <> '' and Len(@pContactPersonPhoneNo)<>10)
	BEGIN
		RAISERROR('Contact Phone No length must be 10 digits',16,1);
	END


	If @pHandledByUserId = 0 
	BEGIN
		RAISERROR('Handled By is required',16,1);
	END

	Declare @DuplicatePartyAndCityName varchar(200)

	Select 
		@DuplicatePartyAndCityName=AccountName+'-'+City.CityName
	From tblAccountMaster AM
	Inner Join tblCityMaster City on AM.CityId=City.CityID and AM.IsActive=1
	where 
	AccountMasterId<>Isnull(@pAccountMasterId,0) and 
	AM.SourceFormId = @pSourceFormId and
	((AM.AccountName=@pAccountName and AM.CityId=@pCityId))
	
	If @DuplicatePartyAndCityName<>'' 
	BEGIN
		Set @DuplicatePartyAndCityName='This party name is already created'
		RAISERROR(@DuplicatePartyAndCityName,16,1);
	END

	Declare @DuplicatePartyAndCityPhone varchar(200)
	DEclare @DuplicatePartyPhone varchar (200)
	Declare @DuplucateContactPerson varchar (100)

	Select 
		 @DuplicatePartyAndCityPhone=AccountName+'-'+City.CityName
		,@DuplicatePartyPhone=AccountName
		,@DuplucateContactPerson=ContactPersonName
	From tblAccountMaster AM
	Inner Join tblCityMaster City on AM.CityId=City.CityID and AM.IsActive=1
	where 
	AccountMasterId<>@pAccountMasterId and 
	AM.SourceFormId = @pSourceFormId and
	(@pPhoneNo<>'' OR @pContactPersonPhoneNo<>'') and 
	(AM.PhoneNo=(Case When @pPhoneNo<>'' Then @pPhoneNo else @pContactPersonPhoneNo end) or 
	 AM.ContactPersonPhoneNo=(Case When @pPhoneNo<>'' Then @pPhoneNo else @pContactPersonPhoneNo end)) 
	
	--Print (@DuplicatePartyAndCityPhone)

	if @DuplicatePartyAndCityPhone<>'' and (@DuplucateContactPerson<>@pContactPersonName)
	BEGIN
		Set @DuplicatePartyAndCityPhone='Phone No : '+(Case When @pPhoneNo<>'' Then @pPhoneNo else @pContactPersonPhoneNo end)+' is exist '+@DuplicatePartyPhone
		RAISERROR(@DuplicatePartyAndCityPhone,16,1);
	END

	-- IF @pDropDownRegionId = 0 
	--BEGIN

		--RAISERROR('Region is required',16,1);

	--END 
	IF NOT EXISTS ( SELECT 1 FROM tblAccountMaster WHERE AccountMasterId = @pAccountMasterId )
	BEGIN
			
		-- Insert statements for procedure here  
		INSERT INTO tblAccountMaster
		(
			CategoryMasterId 
			,AccountName 
			,Address 
			,PinCode
			,CityId 
			,PhoneNo 
			,Email 
			,ContactPersonName 
			,ContactPersonPhoneNo 
			,ContactPersonEmail 
			,ParentAccountMasterId 
			,HandledByUserId 
			,Remakrs 
			,Latitude	
			,Longitude	
			,Location	
			,IsActive 
			,CommandId 
			,CreateBy 
			,CreateDateTime
			,DDMRegionId
			,DDMIndustryTypeId
			,DDMReferenceSourceId
			,FilePath1
			,FilePath2
			,FilePath3
			,FilePath4
			,SourceFormId
		)
		VALUES
		(
			@pCategoryMasterId
			,UPPER(@pAccountName) 
			,@pAddress
			,@pPinCode
			,@pCityId 
			,@pPhoneNo 
			,@pEmail 
			,@pContactPersonName 
			,@pContactPersonPhoneNo 
			,@pContactPersonEmail
			,@pParentAccountMasterId 
			,@pHandledByUserId 
			,@pRemarks
			,@pLatitude	
			,@pLongitude	
			,@pLocation	
			,1 
			,1 
			,@pUserId 
			,Getdate() 
			,@pDDMRegionId
			,@pDDMIndustryTypeId
			,@pDDMReferenceSourceId
			,@pFilePath1
			,@pFilePath2
			,@pFilePath3
			,@pFilePath4
			,@pSourceFormId
		)

		SET @pReturnValue = @@IDENTITY

	END
	ELSE
	BEGIN

		UPDATE AM
		SET  AM.AccountName=@pAccountName 
			,AM.CategoryMasterId=@pCategoryMasterId
			,AM.Address =@pAddress
			,AM.PinCode=@pPinCode
			,AM.CityId=@pCityId 
			,AM.PhoneNo=@pPhoneNo 
			,AM.Email=@pEmail 
			,AM.ContactPersonName=@pContactPersonName
			,AM.ContactPersonPhoneNo=@pContactPersonPhoneNo 
			,AM.ContactPersonEmail=@pContactPersonEmail 
			,AM.ParentAccountMasterId=@pParentAccountMasterId 
			,AM.HandledByUserId=@pHandledByUserId 
			,AM.Remakrs=@pRemarks 
			,AM.Latitude=(Case When Isnull(AM.Location,'')='' or Isnull(AM.Location,'') like '%Ganesh Glory%' then @pLatitude else AM.Latitude end)	
			,AM.Longitude=(Case When Isnull(AM.Location,'')='' or Isnull(AM.Location,'') like '%Ganesh Glory%' then @pLongitude	 else AM.Longitude end)
			,AM.Location=(Case When Isnull(AM.Location,'')='' or Isnull(AM.Location,'') like '%Ganesh Glory%' then @pLocation else AM.Location end)
			,AM.IsActive=1 
			,AM.CommandId=2 
			,AM.UpdateBy=@pUserId 
			,AM.UpdateDateTime=Getdate() 
			,AM.DDMRegionId=@pDDMRegionId
			,AM.DDMIndustryTypeId=@pDDMIndustryTypeId
			,AM.DDMReferenceSourceId=@pDDMReferenceSourceId
			,AM.FilePath1=@pFilePath1
			,AM.FilePath2=@pFilePath2
			,AM.FilePath3=@pFilePath3
			,AM.FilePath4=@pFilePath4
	   FROM tblAccountMaster AM
	   WHERE AM.AccountMasterId = @pAccountMasterId

	   SET @pReturnValue = @pAccountMasterId

	END

	RETURN @pReturnValue

END
GO
