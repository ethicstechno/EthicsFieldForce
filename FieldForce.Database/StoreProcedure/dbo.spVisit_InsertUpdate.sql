IF OBJECT_ID('dbo.spVisit_InsertUpdate', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spVisit_InsertUpdate];
GO

--exec spVisitDetails_InsertUpdate 45944,156,13
CREATE PROCEDURE [dbo].[spVisit_InsertUpdate]
(
	@pVisitId int
   ,@pCategoryMasterId int
   ,@pAccountMasterId int
   ,@pCityId int
   ,@pContactPersonName varchar (50)
   ,@pVisitDetails varchar (500)
   ,@pNextVisitDateTime datetime
   ,@pNextVisitSubject varchar (100)
   ,@pRemarks varchar (500)
   ,@pFilePath varchar (300)
   ,@pLatitude	decimal (8,6)
   ,@pLongitude	decimal (9,6)
   ,@pLocation	varchar (300)
   ,@pTripId int
   ,@pPreviousVisitId int
   ,@pMapKM numeric (18,2)
   ,@pUserId int
   ,@pCompanyMasterId numeric(18,0) = 0
   ,@pBranchMasterId numeric(18,0)= 0
   ,@pDivisionMasterId numeric(18,0)= 0
   ,@pDDMVisitTypeId numeric(18,0)= 0
   ,@pModeOfCommunication tinyint= 0
   ,@pStartTime time= null
   ,@pEndTime time= null
   ,@pVisitStatus tinyint= 0
   ,@pDDMStageId numeric(18,0)= 0
   ,@pSelfieFilePath  varchar(500)= null
   ,@pFilePath2  varchar(500)= null
   ,@pFilePath3  varchar(500)= null
   ,@pFilePath4  varchar(500)= null
   ,@pParameterString varchar(1000) = ''
   ,@pArchitectName varchar (100) -- Add Brijesh Vaddoriya (01/04/2026)
   ,@pSourceFormId bigint = 205
   ,@pDayLogId bigint = 0
   ,@pReturnValue INT OUT
)
AS
BEGIN

	SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED

	SET @pReturnValue = 0

	IF @pAccountMasterId = 0 
	BEGIN

		RAISERROR('Account Name is required',16,1);

	END

	IF @pCategoryMasterId = 0 
	BEGIN

		RAISERROR('Category is required',16,1);

	END
	
	IF @pContactPersonName = '' 
	BEGIN

		RAISERROR('Contact Person is required',16,1);

	END
	
	IF EXISTS (
		SELECT 1 from tblVisit WITH (NOLOCK)
		WHERE Createby=@pUserId
		  and PreviousVisitId=@pPreviousVisitId
		  and (
			(@pTripId > 0 and TripId = @pTripId)
			OR (@pTripId = 0 and @pDayLogId > 0 and DayLogId = @pDayLogId)
		  )
	)
	BEGIN

		RAISERROR('Your Visit is already started!',16,3);

	END 
	
	IF @pLocation = ''
	BEGIN

		RAISERROR('Live address is required',16,1);

	END

	IF @pLatitude = 0 
	BEGIN

		RAISERROR('Live latitude is required',16,1);

	END

	IF @pLongitude = 0 
	BEGIN

		RAISERROR('Live longitude is required',16,1);

	END

	DECLARE @pDocumentNo numeric(18,0)= 0

		SELECT @pDocumentNo = ISNULL(MAX(DocumentNo),0) + 1
		FROM tblVisit WITH(NOLOCK)

	INSERT INTO tblVisit
	(				 
		CategoryMasterId
		,AccountMasterId
		,CityId
		,ContactPersonName
		,VisitDetails
		,NextVisitDateTime
		,NextVisitSubject
		,Remakrs
		,FilePath
		,Latitude
		,Longitude
		,Location
		,TripId
		,PreviousVisitId
		,MapKM
		,IsActive
		,CommandId
		,CreateBy
		,CreateDateTime
		,CompanyMasterId
		,BranchMasterId
		,DivisionMasterId
		,ModeOfCommunication
		,StartTime
		,EndTime
		,VisitStatus
		,DDMStageId
		,DDMVisitTypeId
		,SelfieFilePath
		,FilePath2
		,FilePath3
		,FilePath4
		,DocumentNo
		,ArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
		,SourceFormId
		,DayLogId
	)
	VALUES
	(
		@pCategoryMasterId
		,@pAccountMasterId
		,@pCityId
		,@pContactPersonName
		,@pVisitDetails
		,@pNextVisitDateTime
		,@pNextVisitSubject
		,@pRemarks
		,@pFilePath
		,@pLatitude
		,@pLongitude
		,@pLocation
		,@pTripId
		,@pPreviousVisitId
		,@pMapKM
		,1 
		,1 
		,@pUserId 
		,Getdate() 
		,@pCompanyMasterId 
		,@pBranchMasterId 
		,@pDivisionMasterId 
		,@pModeOfCommunication 
		,@pStartTime 
		,@pEndTime 
		,@pVisitStatus 
		,@pDDMStageId 
		,@pDDMVisitTypeId 
		,@pSelfieFilePath  
		,@pFilePath2  
		,@pFilePath3  
		,@pFilePath4
		,@pDocumentNo
		,@pArchitectName -- Add Brijesh Vaddoriya (01/04/2026)
		,@pSourceFormId
		,@pDayLogId
	)

	SET @pVisitId = @@IDENTITY

	insert into tblNotification (FromUserMasterId, NotificationTitle, NotificationMessage, FormId, TableName, TransactionId, MessageSentDevice, NotificationType, EntryUserMasterId, EntryDateTime)
	values (1, 'Visit Entry', 'Add new Visit', 205, 'tblVisit', @pVisitId, '', 0, @pUserId, GETDATE())
	
	DECLARE @apiId NUMERIC(18, 0) = 0
	SET @apiId = @@IDENTITY

	insert into tblNotificationDetails (NotificationId, ToUserMasterId, SentDateTime, IsRead, EntryUserMasterId, EntryDateTime,	FirebaseAPIStatus)
	values (@apiId, @pUserId, GETDATE(), 0, @pUserId, GETDATE(), 0)

	SET @pReturnValue = @pVisitId
			 
	Update AM 
	SET
		AM.Location=V.Location
		,AM.Latitude=V.Latitude
		,AM.Longitude=V.Longitude			 
	FROM tblAccountMaster AM
	INNER JOIN tblVisit V 
	ON AM.AccountMasterId=V.AccountMasterId 
	AND V.VisitId=@pVisitId 
	AND (Isnull(AM.Location,'') = '' OR ISNULL(AM.Location, '') LIKE '%Ganesh Glory%')

	RETURN @pReturnValue	

END
GO
