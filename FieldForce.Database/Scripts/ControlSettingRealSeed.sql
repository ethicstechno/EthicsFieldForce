-- ============================================================================
-- FieldForceConnect: Real ControlSettingMaster Seed Script
-- Exact schema match for dbo.ControlSettingMaster (all 50 columns)
-- Resolves FormId dynamically from dbo.FormMaster / dbo.MenuMaster by Controller,
-- with safe fallback FormIds if a menu row is not yet present.
-- Idempotent: skips rows that already exist for (FormId, PageName, FieldName).
-- ============================================================================

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

IF OBJECT_ID('tempdb..#RealControlSeed') IS NOT NULL DROP TABLE #RealControlSeed;
CREATE TABLE #RealControlSeed (
    ControllerKey        VARCHAR(100),
    FallbackFormId       NUMERIC(18, 0),
    PageName             VARCHAR(100),
    TabName              VARCHAR(100),
    SectionName          VARCHAR(100),
    ControlName          VARCHAR(100),
    ControlType          VARCHAR(50),
    FieldName            VARCHAR(100),
    FieldCaption         VARCHAR(100),
    DataType             VARCHAR(50),
    TableName            VARCHAR(200),
    LookupSource         VARCHAR(100),
    DefaultValue         VARCHAR(250),
    MaxLength            INT,
    DisplayOrder         INT,
    ColumnWidth          INT,
    IsVisible            BIT,
    IsEditable           BIT,
    IsSortable           BIT,
    IsFilterable         BIT,
    IsMandatory          BIT,
    IsSearchable         BIT,
    IsKeyField           BIT,
    MandatoryMessage     VARCHAR(250)
);

-- ============================================================================
-- 1. Department Master (FormId = 7)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('Department', 7, 'LIST', NULL, 'General Information', 'departmentName', 'TextBox', 'departmentName', 'Department Name', 'string', 'DepartmentMaster', NULL, NULL, 100, 1, 6, 1, 1, 1, 1, 1, 1, 0, NULL),
('Department', 7, 'LIST', NULL, 'General Information', 'isActive',       'Checkbox','isActive',       'Status',          'bit',    'DepartmentMaster', NULL, '1',  NULL,2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('Department', 7, 'ADD',  NULL, 'General Information', 'departmentName', 'TextBox', 'departmentName', 'Department Name', 'string', 'DepartmentMaster', NULL, NULL, 100, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Department Name is required.'),
('Department', 7, 'ADD',  NULL, 'General Information', 'isActive',       'Checkbox','isActive',       'Is Active',       'bit',    'DepartmentMaster', NULL, '1',  NULL,2, 4, 1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 2. Designation Master (FormId = 8)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('Designation', 8, 'LIST', NULL, 'General Information', 'designationName', 'TextBox', 'designationName', 'Designation Name', 'string', 'DesignationMaster', NULL, NULL, 100, 1, 6, 1, 1, 1, 1, 1, 1, 0, NULL),
('Designation', 8, 'LIST', NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Status',           'bit',    'DesignationMaster', NULL, '1',  NULL,2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('Designation', 8, 'ADD',  NULL, 'General Information', 'designationName', 'TextBox', 'designationName', 'Designation Name', 'string', 'DesignationMaster', NULL, NULL, 100, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Designation Name is required.'),
('Designation', 8, 'ADD',  NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Is Active',        'bit',    'DesignationMaster', NULL, '1',  NULL,2, 4, 1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 3. Vehicle Type Master (FormId = 6)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('VehicleType', 6, 'LIST', NULL, 'General Information', 'vehicleTypeName', 'TextBox', 'vehicleTypeName', 'Vehicle Type',    'string',  'VehicleTypeMaster', NULL, NULL, 100, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('VehicleType', 6, 'LIST', NULL, 'General Information', 'perKmRate',       'Number',  'perKmRate',       'Per KM Rate',     'decimal', 'VehicleTypeMaster', NULL, '0',  NULL,2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('VehicleType', 6, 'LIST', NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Status',          'bit',     'VehicleTypeMaster', NULL, '1',  NULL,3, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('VehicleType', 6, 'ADD',  NULL, 'General Information', 'vehicleTypeName', 'TextBox', 'vehicleTypeName', 'Vehicle Type',    'string',  'VehicleTypeMaster', NULL, NULL, 100, 1, 4, 1, 1, 0, 0, 1, 0, 0, 'Vehicle Type is required.'),
('VehicleType', 6, 'ADD',  NULL, 'General Information', 'perKmRate',       'Number',  'perKmRate',       'Per KM Rate',     'decimal', 'VehicleTypeMaster', NULL, '0',  NULL,2, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('VehicleType', 6, 'ADD',  NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Is Active',       'bit',     'VehicleTypeMaster', NULL, '1',  NULL,3, 4, 1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 4. Control Mode Master (FormId = 9)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('ControlMode', 9, 'LIST', NULL, 'General Information', 'controlModeName', 'TextBox', 'controlModeName', 'Control Mode', 'string', 'ControlModeMaster', NULL, NULL, 100, 1, 6, 1, 1, 1, 1, 1, 1, 0, NULL),
('ControlMode', 9, 'LIST', NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Status',       'bit',    'ControlModeMaster', NULL, '1',  NULL,2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('ControlMode', 9, 'ADD',  NULL, 'General Information', 'controlModeName', 'TextBox', 'controlModeName', 'Control Mode', 'string', 'ControlModeMaster', NULL, NULL, 100, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Control Mode Name is required.'),
('ControlMode', 9, 'ADD',  NULL, 'General Information', 'isActive',        'Checkbox','isActive',        'Is Active',    'bit',    'ControlModeMaster', NULL, '1',  NULL,2, 4, 1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 5. Location Masters (Country=13, State=14, City=16, CityCategory=17, Zone=15)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('Country',      13, 'LIST', NULL, 'General Information', 'countryId',        'Number',  'countryId',        'ID',            'numeric', 'CountryMaster',      NULL, NULL, NULL, 1, 4, 1, 0, 1, 0, 0, 0, 1, NULL),
('Country',      13, 'LIST', NULL, 'General Information', 'countryName',      'TextBox', 'countryName',      'Country Name',  'string',  'CountryMaster',      NULL, NULL, 100,  2, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('State',        14, 'LIST', NULL, 'General Information', 'stateId',          'Number',  'stateId',          'ID',            'numeric', 'StateMaster',        NULL, NULL, NULL, 1, 4, 1, 0, 1, 0, 0, 0, 1, NULL),
('State',        14, 'LIST', NULL, 'General Information', 'stateName',        'TextBox', 'stateName',        'State Name',    'string',  'StateMaster',        NULL, NULL, 100,  2, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('City',         16, 'LIST', NULL, 'General Information', 'cityId',           'Number',  'cityId',           'ID',            'numeric', 'CityMaster',         NULL, NULL, NULL, 1, 4, 1, 0, 1, 0, 0, 0, 1, NULL),
('City',         16, 'LIST', NULL, 'General Information', 'cityName',         'TextBox', 'cityName',         'City Name',     'string',  'CityMaster',         NULL, NULL, 100,  2, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('CityCategory', 17, 'LIST', NULL, 'General Information', 'cityCategoryName', 'TextBox', 'cityCategoryName', 'City Category', 'string',  'CityCategoryMaster', NULL, NULL, 100,  1, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('Zone',         15, 'LIST', NULL, 'General Information', 'zoneId',           'Number',  'zoneId',           'ID',            'numeric', 'ZoneMaster',         NULL, NULL, NULL, 1, 4, 1, 0, 1, 0, 0, 0, 1, NULL),
('Zone',         15, 'LIST', NULL, 'General Information', 'zoneName',         'TextBox', 'zoneName',         'Zone Name',     'string',  'ZoneMaster',         NULL, NULL, 100,  2, 8, 1, 1, 1, 1, 1, 1, 0, NULL);

-- ============================================================================
-- 6. Expense Type (10), Product Group (234), Product (233), UserCategoryGrade (18), MediaLibrary (232)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('ExpenseType',       10,  'LIST', NULL, 'General Information', 'expenseTypeName',   'TextBox', 'expenseTypeName',   'Expense Type',   'string',  'ExpenseType',             NULL, NULL, 100, 1, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('ProductGroup',      234, 'LIST', NULL, 'General Information', 'productGroupName',  'TextBox', 'productGroupName',  'Product Group',  'string',  'ProductGroupMaster',      NULL, NULL, 100, 1, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('Product',           233, 'LIST', NULL, 'General Information', 'productCode',       'TextBox', 'productCode',       'Product Code',   'string',  'ProductMaster',           NULL, NULL, 50,  1, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('Product',           233, 'LIST', NULL, 'General Information', 'productName',       'TextBox', 'productName',       'Product Name',   'string',  'ProductMaster',           NULL, NULL, 200, 2, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('Product',           233, 'LIST', NULL, 'General Information', 'rate',              'Number',  'rate',              'Rate',           'decimal', 'ProductMaster',           NULL, '0',  NULL,3, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('UserCategoryGrade', 18,  'LIST', NULL, 'General Information', 'categoryName',      'TextBox', 'categoryName',      'Category Grade', 'string',  'UserCategoryGradeMaster', NULL, NULL, 100, 1, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('MediaLibrary',      232, 'LIST', NULL, 'General Information', 'title',             'TextBox', 'title',             'Title',          'string',  'MediaLibrary',            NULL, NULL, 200, 1, 8, 1, 1, 1, 1, 1, 1, 0, NULL);

-- ============================================================================
-- 7. Party / Dealer Master (204)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('PartyDealer', 204, 'LIST', NULL, 'General Information', 'accountName',       'TextBox', 'accountName',       'Party / Dealer', 'string', 'AccountMaster', NULL, NULL, 200, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('PartyDealer', 204, 'LIST', NULL, 'General Information', 'categoryName',      'TextBox', 'categoryName',      'Category',       'string', 'AccountMaster', NULL, NULL, 100, 2, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('PartyDealer', 204, 'LIST', NULL, 'General Information', 'contactPersonName', 'TextBox', 'contactPersonName', 'Contact Person', 'string', 'AccountMaster', NULL, NULL, 100, 3, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('PartyDealer', 204, 'LIST', NULL, 'General Information', 'phoneNo',           'TextBox', 'phoneNo',           'Phone No',       'string', 'AccountMaster', NULL, NULL, 20,  4, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('PartyDealer', 204, 'LIST', NULL, 'General Information', 'cityName',          'TextBox', 'cityName',          'City',           'string', 'AccountMaster', NULL, NULL, 100, 5, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('PartyDealer', 204, 'ADD',  'Basic', 'Party Details',    'accountName',       'TextBox', 'accountName',       'Party / Dealer Name', 'string', 'AccountMaster', NULL, NULL, 200, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Party / Dealer Name is required.'),
('PartyDealer', 204, 'ADD',  'Basic', 'Party Details',    'contactPersonName', 'TextBox', 'contactPersonName', 'Contact Person',      'string', 'AccountMaster', NULL, NULL, 100, 2, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('PartyDealer', 204, 'ADD',  'Basic', 'Contact & Address','phoneNo',           'PhoneInput','phoneNo',         'Phone No',            'string', 'AccountMaster', NULL, NULL, 20,  3, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('PartyDealer', 204, 'ADD',  'Basic', 'Contact & Address','email',             'TextBox', 'email',             'Email',               'string', 'AccountMaster', NULL, NULL, 150, 4, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('PartyDealer', 204, 'ADD',  'Basic', 'Contact & Address','address',           'TextArea','address',           'Address',             'string', 'AccountMaster', NULL, NULL, 500, 5, 12,1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 8. Attendance (230), Visits (205), Expenses (20 & 207), TourPlan (206), Trips (231), Leave (210)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('AttendanceEntry', 230, 'LIST', NULL, 'Attendance', 'userName',          'TextBox', 'userName',          'Employee',     'string', 'tblUserAttendance', NULL, NULL, 100, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('AttendanceEntry', 230, 'LIST', NULL, 'Attendance', 'punchInDate',       'TextBox', 'punchInDate',       'Date',         'string', 'tblUserAttendance', NULL, NULL, 50,  2, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('AttendanceEntry', 230, 'LIST', NULL, 'Attendance', 'punchInTime',       'TextBox', 'punchInTime',       'Punch In',     'string', 'tblUserAttendance', NULL, NULL, 50,  3, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('AttendanceEntry', 230, 'LIST', NULL, 'Attendance', 'punchOutTime',      'TextBox', 'punchOutTime',      'Punch Out',    'string', 'tblUserAttendance', NULL, NULL, 50,  4, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('AttendanceEntry', 230, 'LIST', NULL, 'Attendance', 'attendanceStatus',  'TextBox', 'attendanceStatus',  'Status',       'string', 'tblUserAttendance', NULL, NULL, 50,  5, 4, 1, 0, 1, 1, 0, 0, 0, NULL),

('Visit', 205, 'LIST', NULL, 'Visits', 'accountName', 'TextBox',  'accountName', 'Party / Account', 'string', 'tblVisit', NULL, NULL, 200, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('Visit', 205, 'LIST', NULL, 'Visits', 'visitDate',   'TextBox',  'visitDate',   'Visit Date',      'string', 'tblVisit', NULL, NULL, 50,  2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('Visit', 205, 'LIST', NULL, 'Visits', 'cityName',    'TextBox',  'cityName',    'City',            'string', 'tblVisit', NULL, NULL, 100, 3, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('Visit', 205, 'LIST', NULL, 'Visits', 'remarks',     'TextArea', 'remarks',     'Remarks',         'string', 'tblVisit', NULL, NULL, 500, 4, 12,1, 1, 0, 0, 0, 0, 0, NULL),
('Visit', 205, 'ADD',  NULL, 'Visit Details', 'accountName', 'TextBox',  'accountName', 'Party / Account', 'string', 'tblVisit', 'PartyDealer', NULL, 200, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Party / Account is required.'),
('Visit', 205, 'ADD',  NULL, 'Visit Details', 'visitDate',   'Date',     'visitDate',   'Visit Date',      'date',   'tblVisit', NULL,          NULL, 50,  2, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('Visit', 205, 'ADD',  NULL, 'Visit Details', 'remarks',     'TextArea', 'remarks',     'Remarks',         'string', 'tblVisit', NULL,          NULL, 500, 3, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('Expenses', 20, 'LIST', NULL, 'Expenses', 'expenseTypeName', 'TextBox', 'expenseTypeName', 'Expense Type', 'string',  'tblExpense', NULL, NULL, 100, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('Expenses', 20, 'LIST', NULL, 'Expenses', 'expenseDate',     'TextBox', 'expenseDate',     'Date',         'string',  'tblExpense', NULL, NULL, 50,  2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('Expenses', 20, 'LIST', NULL, 'Expenses', 'expenseAmount',   'Number',  'expenseAmount',   'Amount',       'decimal', 'tblExpense', NULL, '0',  NULL,3, 4, 1, 1, 1, 0, 1, 0, 0, NULL),
('Expenses', 20, 'LIST', NULL, 'Expenses', 'expenseStatus',   'TextBox', 'expenseStatus',   'Status',       'string',  'tblExpense', NULL, NULL, 50,  4, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('Expenses', 20, 'ADD',  NULL, 'Expense Details', 'expenseTypeName', 'TextBox',  'expenseTypeName', 'Expense Type', 'string',  'tblExpense', 'ExpenseType', NULL, 100, 1, 4, 1, 1, 0, 0, 1, 0, 0, 'Expense Type is required.'),
('Expenses', 20, 'ADD',  NULL, 'Expense Details', 'expenseAmount',   'Number',   'expenseAmount',   'Amount',       'decimal', 'tblExpense', NULL,          '0',  NULL,2, 4, 1, 1, 0, 0, 1, 0, 0, 'Amount is required.'),
('Expenses', 20, 'ADD',  NULL, 'Expense Details', 'remarks',         'TextArea', 'remarks',         'Remarks',      'string',  'tblExpense', NULL,          NULL, 500, 3, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('ExpenseEntry', 207, 'LIST', NULL, 'Expenses', 'expenseTypeName', 'TextBox', 'expenseTypeName', 'Expense Type', 'string',  'tblExpense', NULL, NULL, 100, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('ExpenseEntry', 207, 'LIST', NULL, 'Expenses', 'expenseDate',     'TextBox', 'expenseDate',     'Date',         'string',  'tblExpense', NULL, NULL, 50,  2, 4, 1, 1, 1, 1, 0, 0, 0, NULL),
('ExpenseEntry', 207, 'LIST', NULL, 'Expenses', 'expenseAmount',   'Number',  'expenseAmount',   'Amount',       'decimal', 'tblExpense', NULL, '0',  NULL,3, 4, 1, 1, 1, 0, 1, 0, 0, NULL),
('ExpenseEntry', 207, 'LIST', NULL, 'Expenses', 'expenseStatus',   'TextBox', 'expenseStatus',   'Status',       'string',  'tblExpense', NULL, NULL, 50,  4, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('ExpenseEntry', 207, 'ADD',  NULL, 'Expense Details', 'expenseTypeName', 'TextBox',  'expenseTypeName', 'Expense Type', 'string',  'tblExpense', 'ExpenseType', NULL, 100, 1, 4, 1, 1, 0, 0, 1, 0, 0, 'Expense Type is required.'),
('ExpenseEntry', 207, 'ADD',  NULL, 'Expense Details', 'expenseAmount',   'Number',   'expenseAmount',   'Amount',       'decimal', 'tblExpense', NULL,          '0',  NULL,2, 4, 1, 1, 0, 0, 1, 0, 0, 'Amount is required.'),
('ExpenseEntry', 207, 'ADD',  NULL, 'Expense Details', 'remarks',         'TextArea', 'remarks',         'Remarks',      'string',  'tblExpense', NULL,          NULL, 500, 3, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('TourPlan', 206, 'LIST', NULL, 'Tour Plan', 'planDate',         'TextBox', 'planDate',         'Plan Date', 'string', 'tblTourPlan', NULL, NULL, 50,  1, 4, 1, 1, 1, 1, 1, 0, 0, NULL),
('TourPlan', 206, 'LIST', NULL, 'Tour Plan', 'cityStateCountry', 'TextBox', 'cityStateCountry', 'City',      'string', 'tblTourPlan', NULL, NULL, 200, 2, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('TourPlan', 206, 'LIST', NULL, 'Tour Plan', 'accountName',      'TextBox', 'accountName',      'Party',     'string', 'tblTourPlan', NULL, NULL, 200, 3, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('TourPlan', 206, 'LIST', NULL, 'Tour Plan', 'purpose',          'TextBox', 'purpose',          'Purpose',   'string', 'tblTourPlan', NULL, NULL, 250, 4, 4, 1, 1, 1, 0, 1, 1, 0, NULL),
('TourPlan', 206, 'ADD',  NULL, 'Tour Plan Details', 'planDate', 'Date',     'planDate', 'Plan Date', 'date',   'tblTourPlan', NULL, NULL, 50,  1, 4, 1, 1, 0, 0, 1, 0, 0, 'Plan Date is required.'),
('TourPlan', 206, 'ADD',  NULL, 'Tour Plan Details', 'purpose',  'TextBox',  'purpose',  'Purpose',   'string', 'tblTourPlan', NULL, NULL, 250, 2, 8, 1, 1, 0, 0, 1, 0, 0, 'Purpose is required.'),
('TourPlan', 206, 'ADD',  NULL, 'Tour Plan Details', 'remarks',  'TextArea', 'remarks',  'Remarks',   'string', 'tblTourPlan', NULL, NULL, 500, 3, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('Trip', 231, 'LIST', NULL, 'Trips', 'vehicleTypeName', 'TextBox', 'vehicleTypeName', 'Vehicle Type',  'string',  'tblTripMaster', NULL, NULL, 100, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('Trip', 231, 'LIST', NULL, 'Trips', 'startDateTime',   'TextBox', 'startDateTime',   'Start Time',    'string',  'tblTripMaster', NULL, NULL, 50,  2, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('Trip', 231, 'LIST', NULL, 'Trips', 'endDateTime',     'TextBox', 'endDateTime',     'End Time',      'string',  'tblTripMaster', NULL, NULL, 50,  3, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('Trip', 231, 'LIST', NULL, 'Trips', 'totalKm',         'Number',  'totalKm',         'Total KM',      'decimal', 'tblTripMaster', NULL, '0',  NULL,4, 4, 1, 0, 1, 0, 0, 0, 0, NULL),

('LeaveApplication', 210, 'LIST', NULL, 'Leave', 'userName',                'TextBox', 'userName',                'Employee',   'string',  'tblLeaveApplication', NULL, NULL, 100, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('LeaveApplication', 210, 'LIST', NULL, 'Leave', 'leaveTypeName',           'TextBox', 'leaveTypeName',           'Leave Type', 'string',  'tblLeaveApplication', NULL, NULL, 100, 2, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('LeaveApplication', 210, 'LIST', NULL, 'Leave', 'leaveFromDate',           'TextBox', 'leaveFromDate',           'From Date',  'string',  'tblLeaveApplication', NULL, NULL, 50,  3, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('LeaveApplication', 210, 'LIST', NULL, 'Leave', 'leaveToDate',             'TextBox', 'leaveToDate',             'To Date',    'string',  'tblLeaveApplication', NULL, NULL, 50,  4, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('LeaveApplication', 210, 'LIST', NULL, 'Leave', 'leaveApprovalStatusName', 'TextBox', 'leaveApprovalStatusName', 'Status',     'string',  'tblLeaveApplication', NULL, NULL, 50,  5, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('LeaveApplication', 210, 'ADD',  NULL, 'Leave Details', 'leaveFromDate', 'Date',     'leaveFromDate', 'From Date', 'date',   'tblLeaveApplication', NULL, NULL, 50,  1, 4, 1, 1, 0, 0, 1, 0, 0, 'From Date is required.'),
('LeaveApplication', 210, 'ADD',  NULL, 'Leave Details', 'leaveToDate',   'Date',     'leaveToDate',   'To Date',   'date',   'tblLeaveApplication', NULL, NULL, 50,  2, 4, 1, 1, 0, 0, 1, 0, 0, 'To Date is required.'),
('LeaveApplication', 210, 'ADD',  NULL, 'Leave Details', 'reason',        'TextArea', 'reason',        'Reason',    'string', 'tblLeaveApplication', NULL, NULL, 500, 3, 12,1, 1, 0, 0, 1, 0, 0, 'Reason is required.');

-- ============================================================================
-- 9. Inquiry (212), Quotation (213), Order (214)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('Inquiry', 212, 'LIST', NULL, 'Inquiries', 'documentNo',        'Number',  'documentNo',        'Doc No',  'numeric', 'tblInquiry', NULL, NULL, NULL, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('Inquiry', 212, 'LIST', NULL, 'Inquiries', 'inquiryDate',       'TextBox', 'inquiryDate',       'Date',    'string',  'tblInquiry', NULL, NULL, 50,   2, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('Inquiry', 212, 'LIST', NULL, 'Inquiries', 'accountName',       'TextBox', 'accountName',       'Party',   'string',  'tblInquiry', NULL, NULL, 200,  3, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('Inquiry', 212, 'LIST', NULL, 'Inquiries', 'inquiryStatusName', 'TextBox', 'inquiryStatusName', 'Status',  'string',  'tblInquiry', NULL, NULL, 50,   4, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('Inquiry', 212, 'ADD',  NULL, 'Inquiry Details', 'accountName', 'TextBox',  'accountName', 'Party / Account', 'string', 'tblInquiry', 'PartyDealer', NULL, 200, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Party is required.'),
('Inquiry', 212, 'ADD',  NULL, 'Inquiry Details', 'remarks',     'TextArea', 'remarks',     'Remarks',         'string', 'tblInquiry', NULL,          NULL, 500, 2, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('Quotation', 213, 'LIST', NULL, 'Quotations', 'documentNo',          'Number',  'documentNo',          'Doc No', 'numeric', 'tblQuotation', NULL, NULL, NULL, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('Quotation', 213, 'LIST', NULL, 'Quotations', 'quotationDate',       'TextBox', 'quotationDate',       'Date',   'string',  'tblQuotation', NULL, NULL, 50,   2, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('Quotation', 213, 'LIST', NULL, 'Quotations', 'accountName',         'TextBox', 'accountName',         'Party',  'string',  'tblQuotation', NULL, NULL, 200,  3, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('Quotation', 213, 'LIST', NULL, 'Quotations', 'quotationAmount',     'Number',  'quotationAmount',     'Amount', 'decimal', 'tblQuotation', NULL, '0',  NULL, 4, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('Quotation', 213, 'LIST', NULL, 'Quotations', 'quotationStatusName', 'TextBox', 'quotationStatusName', 'Status', 'string',  'tblQuotation', NULL, NULL, 50,   5, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('Quotation', 213, 'ADD',  NULL, 'Quotation Details', 'accountName', 'TextBox',  'accountName', 'Party / Account', 'string', 'tblQuotation', 'PartyDealer', NULL, 200, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Party is required.'),
('Quotation', 213, 'ADD',  NULL, 'Quotation Details', 'remarks',     'TextArea', 'remarks',     'Remarks',         'string', 'tblQuotation', NULL,          NULL, 500, 2, 12,1, 1, 0, 0, 0, 0, 0, NULL),

('OrderEntry', 214, 'LIST', NULL, 'Orders', 'documentNo',      'Number',  'documentNo',      'Doc No', 'numeric', 'tblOrder', NULL, NULL, NULL, 1, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('OrderEntry', 214, 'LIST', NULL, 'Orders', 'orderDate',       'TextBox', 'orderDate',       'Date',   'string',  'tblOrder', NULL, NULL, 50,   2, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('OrderEntry', 214, 'LIST', NULL, 'Orders', 'accountName',     'TextBox', 'accountName',     'Party',  'string',  'tblOrder', NULL, NULL, 200,  3, 4, 1, 0, 1, 1, 0, 1, 0, NULL),
('OrderEntry', 214, 'LIST', NULL, 'Orders', 'orderAmount',     'Number',  'orderAmount',     'Amount', 'decimal', 'tblOrder', NULL, '0',  NULL, 4, 4, 1, 0, 1, 0, 0, 0, 0, NULL),
('OrderEntry', 214, 'LIST', NULL, 'Orders', 'orderStatusName', 'TextBox', 'orderStatusName', 'Status', 'string',  'tblOrder', NULL, NULL, 50,   5, 4, 1, 0, 1, 1, 0, 0, 0, NULL),
('OrderEntry', 214, 'ADD',  NULL, 'Order Details', 'accountName', 'TextBox',  'accountName', 'Party / Account', 'string', 'tblOrder', 'PartyDealer', NULL, 200, 1, 8, 1, 1, 0, 0, 1, 0, 0, 'Party is required.'),
('OrderEntry', 214, 'ADD',  NULL, 'Order Details', 'remarks',     'TextArea', 'remarks',     'Remarks',         'string', 'tblOrder', NULL,          NULL, 500, 2, 12,1, 1, 0, 0, 0, 0, 0, NULL);

-- ============================================================================
-- 10. Users (11), UserRole (12), Authorization (225)
-- ============================================================================
INSERT INTO #RealControlSeed VALUES
('Users',         11,  'LIST', NULL, 'Users', 'userName', 'TextBox',   'userName', 'User Name', 'string', 'UserMaster', NULL, NULL, 100, 1, 4, 1, 1, 1, 1, 1, 1, 0, NULL),
('Users',         11,  'LIST', NULL, 'Users', 'email',    'TextBox',   'email',    'Email',     'string', 'UserMaster', NULL, NULL, 150, 2, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('Users',         11,  'LIST', NULL, 'Users', 'mobileNo', 'PhoneInput','mobileNo', 'Mobile No', 'string', 'UserMaster', NULL, NULL, 20,  3, 4, 1, 1, 1, 1, 0, 1, 0, NULL),
('Users',         11,  'ADD',  NULL, 'User Details', 'userName', 'TextBox',   'userName', 'User Name', 'string', 'UserMaster', NULL, NULL, 100, 1, 4, 1, 1, 0, 0, 1, 0, 0, 'User Name is required.'),
('Users',         11,  'ADD',  NULL, 'User Details', 'email',    'TextBox',   'email',    'Email',     'string', 'UserMaster', NULL, NULL, 150, 2, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('Users',         11,  'ADD',  NULL, 'User Details', 'mobileNo', 'PhoneInput','mobileNo', 'Mobile No', 'string', 'UserMaster', NULL, NULL, 20,  3, 4, 1, 1, 0, 0, 0, 0, 0, NULL),
('UserRole',      12,  'LIST', NULL, 'Roles', 'roleName', 'TextBox', 'roleName', 'Role Name', 'string', 'UserRole', NULL, NULL, 100, 1, 8, 1, 1, 1, 1, 1, 1, 0, NULL),
('Authorization', 225, 'LIST', NULL, 'Approvals', 'documentName',  'TextBox', 'documentName',  'Document',      'string',  'ApprovalRequest', NULL, NULL, 100, 1, 6, 1, 0, 1, 1, 0, 1, 0, NULL),
('Authorization', 225, 'LIST', NULL, 'Approvals', 'documentCount', 'Number',  'documentCount', 'Pending Count', 'numeric', 'ApprovalRequest', NULL, '0',  NULL,2, 6, 1, 0, 1, 0, 0, 0, 0, NULL);

-- ============================================================================
-- Resolve real FormId from FormMaster / MenuMaster if present, else use FallbackFormId
-- ============================================================================
DECLARE @ResolvedFormMap TABLE (ControllerKey VARCHAR(100), FormId NUMERIC(18, 0));

IF OBJECT_ID('dbo.FormMaster', 'U') IS NOT NULL
BEGIN
    INSERT INTO @ResolvedFormMap (ControllerKey, FormId)
    SELECT DISTINCT s.ControllerKey, COALESCE(f.FormId, s.FallbackFormId)
    FROM (SELECT DISTINCT ControllerKey, FallbackFormId FROM #RealControlSeed) s
    OUTER APPLY (
        SELECT TOP 1 FormId
        FROM dbo.FormMaster fm
        WHERE LOWER(ISNULL(fm.Controller, '')) = LOWER(s.ControllerKey)
           OR LOWER(ISNULL(fm.FormName, '')) = LOWER(s.ControllerKey)
    ) f;
END
ELSE IF OBJECT_ID('dbo.MenuMaster', 'U') IS NOT NULL
BEGIN
    INSERT INTO @ResolvedFormMap (ControllerKey, FormId)
    SELECT DISTINCT s.ControllerKey, COALESCE(m.FormId, s.FallbackFormId)
    FROM (SELECT DISTINCT ControllerKey, FallbackFormId FROM #RealControlSeed) s
    OUTER APPLY (
        SELECT TOP 1 FormId
        FROM dbo.MenuMaster mm
        WHERE LOWER(ISNULL(mm.Controller, '')) = LOWER(s.ControllerKey)
    ) m;
END
ELSE
BEGIN
    INSERT INTO @ResolvedFormMap (ControllerKey, FormId)
    SELECT DISTINCT ControllerKey, FallbackFormId FROM #RealControlSeed;
END

-- Insert into dbo.ControlSettingMaster (exact 50-column table compatibility)
INSERT INTO dbo.ControlSettingMaster (
    FormId, PageName, TabName, SectionName, ControlName, ControlType,
    FieldName, FieldCaption, DataType, TableName, TableAlias,
    Formula, LookupSource, LookupQuery, MaxLength, DefaultValue,
    SearchCriteria, ValidationExpression, ValidationType,
    DisplayOrder, ColumnWidth, IsVisible, IsEditable, IsSortable, IsFilterable, IsMandatory,
    IsSearchable, IsFrozen, IsKeyField, MandatoryCondition, MandatoryMessage,
    CanCustomizeClientWise, CanCustomizeUserRoleWise, CanCustomizeUserWise, IsUserDefinedField,
    IsActive, IsDeleted, CreatedByUserMasterId, CreatedDateTime, RedirectFormId
)
SELECT
    r.FormId,
    s.PageName,
    s.TabName,
    s.SectionName,
    s.ControlName,
    s.ControlType,
    s.FieldName,
    s.FieldCaption,
    s.DataType,
    s.TableName,
    NULL AS TableAlias,
    NULL AS Formula,
    s.LookupSource,
    NULL AS LookupQuery,
    s.MaxLength,
    s.DefaultValue,
    NULL AS SearchCriteria,
    NULL AS ValidationExpression,
    NULL AS ValidationType,
    s.DisplayOrder,
    s.ColumnWidth,
    s.IsVisible,
    s.IsEditable,
    s.IsSortable,
    s.IsFilterable,
    s.IsMandatory,
    s.IsSearchable,
    0 AS IsFrozen,
    s.IsKeyField,
    NULL AS MandatoryCondition,
    s.MandatoryMessage,
    1 AS CanCustomizeClientWise,
    1 AS CanCustomizeUserRoleWise,
    1 AS CanCustomizeUserWise,
    0 AS IsUserDefinedField,
    1 AS IsActive,
    0 AS IsDeleted,
    1 AS CreatedByUserMasterId,
    GETDATE() AS CreatedDateTime,
    NULL AS RedirectFormId
FROM #RealControlSeed s
INNER JOIN @ResolvedFormMap r ON r.ControllerKey = s.ControllerKey
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.ControlSettingMaster existing
    WHERE existing.FormId = r.FormId
      AND ISNULL(existing.PageName, '') = ISNULL(s.PageName, '')
      AND existing.FieldName = s.FieldName
      AND existing.IsDeleted = 0
);

-- Update TableName on any existing ControlSettingMaster rows so they match exact DB tables
UPDATE m
SET m.TableName = s.TableName
FROM dbo.ControlSettingMaster m
INNER JOIN @ResolvedFormMap r ON r.FormId = m.FormId
INNER JOIN #RealControlSeed s ON s.ControllerKey = r.ControllerKey AND s.PageName = m.PageName AND s.FieldName = m.FieldName
WHERE m.IsDeleted = 0;

DROP TABLE #RealControlSeed;
SELECT COUNT(*) AS TotalControlSettings FROM dbo.ControlSettingMaster WHERE IsDeleted = 0;
GO
