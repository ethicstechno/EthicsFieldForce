-- ============================================================================
-- FieldForceConnect: Insert 3 Sample Unread Notifications for Testing
-- Set @ToUserId to your logged-in UserId (e.g., 1) before running if needed.
-- ============================================================================

DECLARE @ToUserId NUMERIC(18, 0) = 1;
DECLARE @FromUserId NUMERIC(18, 0) = (SELECT TOP 1 UserId FROM dbo.tblUsers ORDER BY UserId ASC);
DECLARE @NotificationId NUMERIC(18, 0);

IF NOT EXISTS (SELECT 1 FROM dbo.tblUsers WHERE UserId = @ToUserId)
BEGIN
    SET @ToUserId = @FromUserId;
END

-- 1. Order Approval Notification
INSERT INTO dbo.tblNotification (
    FromUserMasterId, NotificationTitle, NotificationMessage,
    FormId, TableName, TransactionId, MessageSentDevice, NotificationType,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @FromUserId,
    'New Order Pending Approval',
    'Order #5275 has been submitted and is awaiting your approval.',
    0, 'tblOrder', 5275, 'Web', 1,
    @FromUserId, GETDATE(), '1.0', 0, NULL, NULL
);
SET @NotificationId = SCOPE_IDENTITY();

INSERT INTO dbo.tblNotificationDetails (
    NotificationId, ToUserMasterId, SentDateTime, IsRead, ReadDatetime,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @NotificationId, @ToUserId, GETDATE(), 0, NULL,
    @FromUserId, GETDATE(), '1.0', 0, NULL, NULL
);

-- 2. Quotation Notification
INSERT INTO dbo.tblNotification (
    FromUserMasterId, NotificationTitle, NotificationMessage,
    FormId, TableName, TransactionId, MessageSentDevice, NotificationType,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @FromUserId,
    'Quotation #18 Raised',
    'Quotation #18 for %BHOMI BUILDERS has been raised for review.',
    0, 'tblQuotation', 18, 'Web', 1,
    @FromUserId, DATEADD(MINUTE, -10, GETDATE()), '1.0', 0, NULL, NULL
);
SET @NotificationId = SCOPE_IDENTITY();

INSERT INTO dbo.tblNotificationDetails (
    NotificationId, ToUserMasterId, SentDateTime, IsRead, ReadDatetime,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @NotificationId, @ToUserId, DATEADD(MINUTE, -10, GETDATE()), 0, NULL,
    @FromUserId, DATEADD(MINUTE, -10, GETDATE()), '1.0', 0, NULL, NULL
);

-- 3. Expense Entry Notification
INSERT INTO dbo.tblNotification (
    FromUserMasterId, NotificationTitle, NotificationMessage,
    FormId, TableName, TransactionId, MessageSentDevice, NotificationType,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @FromUserId,
    'Expense Claim Submitted',
    'A new daily allowance expense entry has been submitted for verification.',
    0, 'tblExpense', 1, 'Web', 1,
    @FromUserId, DATEADD(MINUTE, -25, GETDATE()), '1.0', 0, NULL, NULL
);
SET @NotificationId = SCOPE_IDENTITY();

INSERT INTO dbo.tblNotificationDetails (
    NotificationId, ToUserMasterId, SentDateTime, IsRead, ReadDatetime,
    EntryUserMasterId, EntryDateTime, EntryVersion, EditUserMasterId, EditDateTime, EditVersion
)
VALUES (
    @NotificationId, @ToUserId, DATEADD(MINUTE, -25, GETDATE()), 0, NULL,
    @FromUserId, DATEADD(MINUTE, -25, GETDATE()), '1.0', 0, NULL, NULL
);

-- Verify
EXEC spUserNotification_Get @pUserId = @ToUserId, @pIsFirebaseAPIStatus = 0;
GO
