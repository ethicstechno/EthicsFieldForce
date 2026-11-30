using FieldForceWeb.Model.ASPAPIController;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FieldForceWeb.Repository.ServiceContracts.ASPAPIController
{
    public interface IRP_Trip
    {
        public long TripStartAdd(TripStart tripstart, string connectionString);
        public long TripEndAdd(TripEnd tripEnd, string connectionString);
        public List<Trip> GetTripList(GetTripList tripList, string connectionString);
        public List<TripList> GetTripAttendanceLocationList(GetTripList tripList, string connectionString);
        public List<Trip> GetTripListByAttendanceId(TripListByAttendanceId tripList, string connectionString);
        public List<VehicleType> GetVehicleTypeList(GetVehicleTypeList tripList, string connectionString);
        public long SendUserTripLocation(TripLocation userLocation, string connectionString);
        public List<TripLocation> GetUserTripLocationList(GetUserTripLocationList userLocation, string connectionString);
        public List<TourPlan> GetTourPlan(TourPlanGet tourPlan, string connectionString);
        public long TourPlanAdd(TourPlan tourPlan, string connectionString);
        public long TourPlanDelete(TourPlan tourPlan, string connectionString);
    }
}
