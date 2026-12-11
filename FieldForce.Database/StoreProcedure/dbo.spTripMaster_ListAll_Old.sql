IF OBJECT_ID('dbo.spTripMaster_ListAll_Old', 'P') IS NOT NULL
    DROP PROCEDURE [dbo].[spTripMaster_ListAll_Old];
GO

-- Created By : Satish Siddhantar (03/Apr/2022)  
-- Modified by :  
-- Drop procedure spTripMaster_ListAll  
  
/*  
Declare @iError int
EXEC @iError = spTripMaster_ListAll 0,0,'05/06/2022','05/07/2022'
SELECT @iError AS Error

Declare @iError int
EXEC @iError = spTripMaster_ListAll 0,2
SELECT @iError AS Error
  
SELECT * From tblTripMaster  
*/  
  
CREATE PROCEDURE [dbo].[spTripMaster_ListAll_Old]  
 -- Add the parameters for the stored procedure here  
 @pTripId   numeric (18,0) = 0,  
 @pUserId   numeric (18,0) = 0,
 @pStartDate Date = NULL,
 @pEndDate Date = NULL
   
AS  
BEGIN  
BEGIN TRANSACTION   
	--SET NOCOUNT ON added to prevent extra result sets To  
	--interfering with SELECT statements.  
	SET NOCOUNT ON;  
   
	
	DECLARE @iError INT
	SELECT @iError = 0  
    
	--IF (@pStartDate IS NULL OR @pStartDate = '1/1/0001 12:00:00 AM')
	--BEGIN
	--	Set @pStartDate = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE())))  
	--END
	--IF (@pEndDate IS NULL OR @pEndDate = '1/1/0001 12:00:00 AM')
	--BEGIN
	--	Set @pEndDate = DATEADD(mi,26,(DATEADD(HH,5,GETUTCDATE()+1))) 
	--END

	
	--IF NOT EXISTS ( SELECT 1 From tblUsers WITH (NOLOCK) 
	--	WHERE UserId = @pUserId	AND IsActive = 1	
	--	)  
	--BEGIN
	--	RAISERROR('Invalid User',16,1);
	--END

	--Create Table #TempTeamUser
	--(
	-- UserId int
	--,ReportingToId int
	--,DesignationName varchar (50)
	--,Level int
	--)
	
	--If (Select Isnull(MAx(1),0) From tblUsers Where UserId=@pUserId and RoleId=1)>0
	--Begin

	--Insert into #TempTeamUser
	--Exec ETSSP_GetTopToBottomHierarchyWiseUserList @pUserId

	--End
	--Else
	--Begin

	--Insert into #TempTeamUser
	--Select U.UserId,U.ReportingToId,DM.DesignationName,1 as Level From tblUsers U
	--Inner Join tblDesignationMaster DM on U.DesignationId=DM.DesignationID
	--Where U.UserId=@pUserId

	--End



	IF (@pStartDate = '1/1/0001' AND @pEndDate = '1/1/0001') OR (@pStartDate IS NULL AND @pEndDate IS NULL)
	BEGIN
		SELECT 
			  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
			, TM.TripId
			, TM.UserId
			, TM.VehicleTypeId
			--, Isnull(TM.FromPlace,'') as FromPlace
			, TM.FromPlace+(Case When Len(TM.FromPlace)<17 Then Left('                    ',20- Len(TM.FromPlace)) Else '' End) as FromPlace
			, Isnull(TM.FromPlaceLatitude,0) as FromPlaceLatitude
			, Isnull(TM.FromPlaceLongitude,0) as FromPlaceLongitude
			, Isnull(TM.StartMeterReading,0) as StartMeterReading
			, Isnull(TM.StartMeterReadingPhoto,'') as StartMeterReadingPhoto
			, TM.ToPlace+(Case When Len(TM.ToPlace)<17 Then Left('                    ',20- Len(TM.ToPlace)) Else '' End) as ToPlace
			--, Isnull(TM.ToPlace,'') as ToPlace
			, Isnull(TM.ToPlaceLatitude,0) as ToPlaceLatitude
			, Isnull(TM.ToPlaceLongitude,0) as ToPlaceLongitude
			, Isnull(TM.EndMeterReading,0) as EndMeterReading
			, Isnull(TM.EndMeterReadingPhoto,'') as EndMeterReadingPhoto
			, ISNULL(TM.EndTripLatitude,0) As EndTripLatitude
			, ISNULL(TM.EndTripLongitude,0) As EndTripLongitude
			, ISNULL(TM.EndTripLocation,'') As EndTripLocation
			, Isnull(TM.TotalKM,0) as TotalKM
			, TM.TotalTripKm+Isnull(V.TotalTripKm,0) as TotalTripKm
			, Isnull(TM.ActualKm,0) as ActualKm
			, Isnull(TM.Remarks,'') as Remarks
			, TM.IsActive
			, TM.CreateBy
			, ISNULL(TM.IsTripCompleted,0) As IsTripCompleted
			, Case WHEN TM.IsTripCompleted = 1 THEN 'Completed' ELSE 'In Progress' END As TripStatus
			, VTM.VehicleTypeName
			, (UM.FirstName + ' ' + UM.LastName)  As UserName
			, UM.PersonalMobileNo As PersonalMobileNo
			, UM.CompanyMobileNo As CompanyMobileNo
			, FORMAT (TM.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
			, Format(TM.TripCompletionDateTime, 'dd/MM/yyyy hh:mm:ss tt') As TripCompletionDateTime
			, Format(Cast(TM.CreateDateTime As Date), 'dd/MM/yyyy') As TripDate
			, CONVERT(VARCHAR(10), CAST(TM.CreateDateTime AS TIME), 0) As TripTime
			, CONVERT(VARCHAR(10), CAST(TM.TripCompletionDateTime AS TIME), 0) As EndTime
		FROM tblTripMaster TM WITH (NOLOCK)
			INNER JOIN tblVehicleTypeMaster VTM WITH (NOLOCK) ON VTM.VehicleTypeId = TM.VehicleTypeId
			INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = TM.UserId
			LEFT JOIN (Select 
				    V.TripId
				   ,Sum(Isnull(V.MapKM,0)) as TotalTripKm
				   ,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				   From tblVisit V WITH (NOLOCK) 
				   Group by 
				    V.TripId
				   ) as V	ON V.TripId = TM.TripId
		WHERE (@pTripId = 0 OR TM.TripId = @pTripId) AND 
		      (@pUserId = 0 OR TM.UserId = @pUserId) ---- in (Select UserId From #TempTeamUser)
		ORDER BY TRIPID DESC

		Print ('----1-----')
	END
	ELSE
	BEGIN
		SET @pEndDate = DATEADD(Day,1,@pEndDate)
		SELECT 
			  ROW_NUMBER() OVER(ORDER BY (SELECT 1)) AS SerialNo
			, TM.TripId
			, TM.UserId
			, TM.VehicleTypeId
			--, Isnull(TM.FromPlace,'') as FromPlace
			, TM.FromPlace+(Case When Len(TM.FromPlace)<17 Then Left('                    ',20- Len(TM.FromPlace)) Else '' End) as FromPlace
			, Isnull(TM.FromPlaceLatitude,0) as FromPlaceLatitude
			, Isnull(TM.FromPlaceLongitude,0) as FromPlaceLongitude
			, Isnull(TM.StartMeterReading,0) as StartMeterReading
			, Isnull(TM.StartMeterReadingPhoto,'') as StartMeterReadingPhoto
			, TM.ToPlace+(Case When Len(TM.ToPlace)<17 Then Left('                    ',20- Len(TM.ToPlace)) Else '' End) as ToPlace
			--, Isnull(TM.ToPlace,'') as ToPlace
			, Isnull(TM.ToPlaceLatitude,0) as ToPlaceLatitude
			, Isnull(TM.ToPlaceLongitude,0) as ToPlaceLongitude
			, Isnull(TM.EndMeterReading,0) as EndMeterReading
			, Isnull(TM.EndMeterReadingPhoto,'') as EndMeterReadingPhoto
			, ISNULL(TM.EndTripLatitude,0) As EndTripLatitude
			, ISNULL(TM.EndTripLongitude,0) As EndTripLongitude
			, ISNULL(TM.EndTripLocation,'') As EndTripLocation
			, Isnull(TM.TotalKM,0) as TotalKM
			, TM.TotalTripKm+Isnull(V.TotalTripKm,0) as TotalTripKm
			, Isnull(TM.ActualKm,0) as ActualKm
			, Isnull(TM.Remarks,'') as Remarks
			, TM.IsActive
			, TM.CreateBy
			, ISNULL(TM.IsTripCompleted,0) As IsTripCompleted
			, Case WHEN TM.IsTripCompleted = 1 THEN 'Completed' ELSE 'In Progress' END As TripStatus
			, VTM.VehicleTypeName
			, (UM.FirstName + ' ' + UM.LastName)  As UserName
			, UM.PersonalMobileNo As PersonalMobileNo
			, UM.CompanyMobileNo As CompanyMobileNo
			, FORMAT (TM.CreateDateTime, 'dd/MM/yyyy hh:mm:ss tt') As CreateDateTime
			, Format(TM.TripCompletionDateTime, 'dd/MM/yyyy hh:mm:ss tt') As TripCompletionDateTime
			, Format(Cast(TM.CreateDateTime As Date), 'dd/MM/yyyy') As TripDate
			, CONVERT(VARCHAR(10), CAST(TM.CreateDateTime AS TIME), 0) As TripTime
			, CONVERT(VARCHAR(10), CAST(TM.TripCompletionDateTime AS TIME), 0) As EndTime
		FROM tblTripMaster TM WITH (NOLOCK)
			INNER JOIN tblVehicleTypeMaster VTM WITH (NOLOCK) ON VTM.VehicleTypeId = TM.VehicleTypeId
			INNER JOIN tblUsers UM WITH (NOLOCK) ON UM.UserId = TM.UserId
			LEFT JOIN (Select 
				    V.TripId
				   ,Sum(Isnull(V.MapKM,0)) as TotalTripKm
				   ,Sum(Case When Isnull(V.VisitId,0)>0 Then 1 Else 0 end) as VisitCount
				   From tblVisit V WITH (NOLOCK) 
				   Group by 
				    V.TripId
				   ) as V	ON V.TripId = TM.TripId
		WHERE (@pTripId = 0 OR TM.TripId = @pTripId) AND 
		      (@pUserId = 0 OR TM.UserId = @pUserId) AND --in (Select UserId From #TempTeamUser)
			  TM.CreateDateTime Between @pStartDate AND @pEndDate
		ORDER BY TRIPID DESC

		Print ('----2-----')
	END

	--Drop Table #TempTeamUser

	SET @iError = @@ERROR  
	IF @iError <> 0  
	BEGIN  
	GOTO ExitSP  
	END  
    
	ExitSP:  
	IF @iError <> 0  
		BEGIN  
			ROLLBACK TRAN  
			RETURN -1  
		END  
	COMMIT TRANSACTION  
		RETURN 0  
	END
GO
