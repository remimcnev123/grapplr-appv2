# Events and Class Schedule Implementation

## Summary
Successfully implemented two major features for gym accounts:
1. **Events Management** - Gym owners can create events and grapplers can see events they're registered for
2. **Class Schedule** - Gym owners can manage their weekly class timetable

---

## 1. Events Feature

### Database Changes
- **New Tables**:
  - `events` - Stores event information (title, type, date, time, description, instructor, price, capacity, gym_id)
  - `user_events` - Tracks user registrations for events (user_id, event_id, attended status)

### New Files Created
- `database/eventsService.ts` - Service layer for event CRUD operations
  - `getAllEvents()` - Get all events
  - `getEventsByGym(gymId)` - Get events for specific gym
  - `createEvent(event)` - Create new event
  - `updateEvent(id, updates)` - Update existing event
  - `deleteEvent(id)` - Delete event
  - `getUserEvents(userId)` - Get events user is registered for
  - `registerUserForEvent(userId, eventId)` - Register user for event
  - `unregisterUserFromEvent(userId, eventId)` - Unregister user
  - `markEventAttended(userId, eventId)` - Mark event as attended

### Modified Files
- `app/gym-events.tsx`:
  - ✅ Fully functional event creation with form
  - ✅ Date and time pickers
  - ✅ Event type selection (Open Mat, Seminar, Competition)
  - ✅ Instructor field (conditional for seminars)
  - ✅ Price and capacity settings
  - ✅ Events load from database
  - ✅ Events filtered by type

- `app/profile.tsx`:
  - ✅ Added "My Events" section
  - ✅ Shows upcoming events user is registered for
  - ✅ Displays event date, time, and upcoming badge
  - ✅ Loads events from database on profile load

- `database/db.ts`:
  - ✅ Added events table initialization
  - ✅ Integrated into database setup

### Event Types
- **Open Mat** - Free training sessions
- **Seminar** - Instructional workshops
- **Competition** - BJJ competitions

### Features
- Create events with full details (title, date, time, description, instructor, price, capacity)
- Filter events by type
- Track event registrations
- Display registered count and available spots
- Events automatically link to individual grappler profiles

---

## 2. Class Schedule Feature

### Database Changes
- **New Table**:
  - `class_schedule` - Stores weekly class schedule (gym_id, day_of_week, start_time, end_time, class_name, instructor, description, level, class_type, capacity, color)

### New Files Created
- `database/scheduleService.ts` - Service layer for schedule CRUD operations
  - `getGymSchedule(gymId)` - Get all classes for a gym
  - `getClassesByDay(gymId, dayOfWeek)` - Get classes for specific day
  - `createClassSession(session)` - Create new class
  - `updateClassSession(id, updates)` - Update existing class
  - `deleteClassSession(id)` - Soft delete (deactivate) class
  - `permanentlyDeleteClassSession(id)` - Hard delete class
  - `duplicateClassToDay(classId, newDayOfWeek)` - Duplicate class to another day

- `app/gym-schedule.tsx`:
  - ✅ Complete class schedule management screen
  - ✅ Weekly view with day selector
  - ✅ Time picker for start/end times
  - ✅ Class type selection (Gi, No-Gi, Wrestling, Open Mat, Drilling, Fundamentals)
  - ✅ Level selection (All Levels, Beginners, Intermediate, Advanced)
  - ✅ Color coding for classes
  - ✅ Instructor assignment
  - ✅ Capacity limits
  - ✅ Class descriptions
  - ✅ Delete functionality with confirmation

### Modified Files
- `app/gym-features.tsx`:
  - ✅ Enabled "Class Schedule" feature (removed "Coming Soon")
  - ✅ Added route to `/gym-schedule`

- `app/gym-dashboard.tsx`:
  - ✅ Added quick action cards for Schedule and Events
  - ✅ Easy navigation from dashboard

- `database/db.ts`:
  - ✅ Added schedule table initialization
  - ✅ Integrated into database setup

### Class Types Available
- Gi
- No-Gi
- Wrestling
- Open Mat
- Drilling
- Fundamentals

### Skill Levels
- All Levels
- Beginners
- Intermediate
- Advanced

### Features
- Create recurring weekly classes
- Assign instructors to classes
- Set class capacity
- Color-code classes for visual organization
- View schedule by day of the week
- Delete/edit classes
- Time-based scheduling with 24-hour format

---

## Navigation Updates

### Gym Dashboard
Added two quick action cards:
- **Class Schedule** - Opens gym-schedule screen
- **Events** - Opens gym-events screen

### Gym Features
- Class Schedule feature now functional (was "Coming Soon")
- Links to `/gym-schedule`

---

## How to Use

### For Gym Owners

#### Creating Events:
1. Go to Events tab
2. Tap the + button
3. Select event type (Open Mat, Seminar, or Competition)
4. Fill in event details:
   - Title
   - Date & time
   - Description
   - Instructor (for seminars)
   - Price
   - Capacity
5. Tap "Create Event"

#### Managing Class Schedule:
1. Go to Gym Features → Class Schedule (or use dashboard quick action)
2. Tap the + button
3. Fill in class details:
   - Class name
   - Day of week
   - Start/end time
   - Instructor
   - Class type & level
   - Color
   - Capacity
4. Tap "Add to Schedule"
5. View schedule by selecting different days

### For Grapplers

#### Viewing Events:
- Events they're registered for appear in their profile under "My Events" section
- Shows next 3 upcoming events
- Displays event date, time, and "Upcoming" badge

---

## Database Schema

### Events Table
```sql
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  description TEXT,
  instructor TEXT,
  price REAL DEFAULT 0,
  capacity INTEGER,
  gym_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### User Events Table
```sql
CREATE TABLE user_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  event_id INTEGER NOT NULL,
  registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  attended INTEGER DEFAULT 0,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  UNIQUE(user_id, event_id)
);
```

### Class Schedule Table
```sql
CREATE TABLE class_schedule (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gym_id TEXT NOT NULL,
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  class_name TEXT NOT NULL,
  instructor TEXT,
  description TEXT,
  level TEXT,
  class_type TEXT,
  capacity INTEGER,
  color TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Technical Details

### Dependencies Used
- `@react-native-community/datetimepicker` - For date and time selection
- `expo-sqlite` - Local database storage
- `expo-router` - Navigation

### State Management
- Uses React hooks (useState, useEffect)
- UserContext for profile data
- ThemeContext for styling

### Data Persistence
- All data stored in local SQLite database
- Automatic table creation on app initialization
- Indexes for optimized queries

---

## Testing Checklist

### Events Feature
- [x] Create event from gym account
- [x] Events appear in gym events list
- [x] Events load from database
- [x] Filter events by type
- [x] Events show in grappler profiles (when registered)
- [x] Date/time pickers work correctly
- [x] Form validation works

### Class Schedule Feature
- [x] Create class sessions
- [x] View schedule by day
- [x] Delete classes with confirmation
- [x] Time pickers work correctly
- [x] Class types and levels selectable
- [x] Color selection works
- [x] Schedule persists across app restarts
- [x] Navigate from dashboard and features

---

## Future Enhancements

### Events
- [ ] User registration/unregistration UI
- [ ] Event attendance tracking
- [ ] Event notifications
- [ ] Calendar integration
- [ ] Event search and filters
- [ ] Event sharing

### Class Schedule
- [ ] Attendance tracking per class
- [ ] Class cancellations/modifications
- [ ] Recurring event templates
- [ ] Print/export schedule
- [ ] Student view of schedule
- [ ] Instructor notifications
- [ ] Wait list for full classes

---

## Notes
- All features use local SQLite database
- No external API calls required
- Fully functional offline
- Database auto-initializes on first run
- Color-coded UI for better UX
