import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Clock } from 'lucide-react';

// Time options for the dropdowns (12-hour format)
const timeOptions = [
  "12:00 AM", "12:30 AM", 
  "1:00 AM", "1:30 AM", "2:00 AM", "2:30 AM", "3:00 AM", "3:30 AM",
  "4:00 AM", "4:30 AM", "5:00 AM", "5:30 AM", "6:00 AM", "6:30 AM",
  "7:00 AM", "7:30 AM", "8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM",
  "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM",
  "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM",
  "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM",
  "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM",
  "10:00 PM", "10:30 PM", "11:00 PM", "11:30 PM",
];

export function OperatingHoursInput() {
  const { control, watch } = useFormContext();
  
  // Watch values to conditionally render time selectors
  const saturdayOpen = watch("operatingHours.saturdayOpen", false);
  const sundayOpen = watch("operatingHours.sundayOpen", false);

  return (
    <div className="space-y-4">
      <div className="flex items-center mb-2">
        <Clock size={20} className="text-gray-500 mr-2" />
        <label className="block text-lg font-medium text-gray-700">
          운영 시간 / Business Hours
        </label>
      </div>

      {/* Weekdays section */}
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
        <label className="block font-medium text-gray-700 mb-2">
          평일 / Weekdays (Mon-Fri)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Controller
            name="operatingHours.weekdayStart"
            control={control}
            defaultValue="9:00 AM"
            render={({ field }) => (
              <select
                {...field}
                className="border border-gray-300 rounded-md p-2 bg-white"
              >
                {timeOptions.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            )}
          />
          <span className="text-gray-500">—</span>
          <Controller
            name="operatingHours.weekdayEnd"
            control={control}
            defaultValue="6:00 PM"
            render={({ field }) => (
              <select
                {...field}
                className="border border-gray-300 rounded-md p-2 bg-white"
              >
                {timeOptions.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            )}
          />
        </div>
      </div>

      {/* Saturday section */}
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
        <label className="block font-medium text-gray-700 mb-2">
          토요일 / Saturday
        </label>
        <div className="flex items-center mb-3 gap-4">
          <Controller
            name="operatingHours.saturdayOpen"
            control={control}
            defaultValue={false}
            render={({ field: { onChange, value } }) => (
              <>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="satOpen"
                    checked={value === true}
                    onChange={() => onChange(true)}
                    className="mr-1"
                  />
                  <label htmlFor="satOpen" className="text-gray-700">운영함 / Open</label>
                </div>
                <div className="flex items-center ml-4">
                  <input
                    type="radio"
                    id="satClosed"
                    checked={value === false}
                    onChange={() => onChange(false)}
                    className="mr-1"
                  />
                  <label htmlFor="satClosed" className="text-gray-700">운영 안 함 / Closed</label>
                </div>
              </>
            )}
          />
        </div>
        
        {saturdayOpen && (
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Controller
              name="operatingHours.saturdayStart"
              control={control}
              defaultValue="9:00 AM"
              render={({ field }) => (
                <select
                  {...field}
                  className="border border-gray-300 rounded-md p-2 bg-white"
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              )}
            />
            <span className="text-gray-500">—</span>
            <Controller
              name="operatingHours.saturdayEnd"
              control={control}
              defaultValue="2:00 PM"
              render={({ field }) => (
                <select
                  {...field}
                  className="border border-gray-300 rounded-md p-2 bg-white"
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              )}
            />
          </div>
        )}
      </div>

      {/* Sunday & Holidays section */}
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
        <label className="block font-medium text-gray-700 mb-2">
          일요일 및 공휴일 / Sunday & Holidays
        </label>
        <div className="flex items-center mb-3 gap-4">
          <Controller
            name="operatingHours.sundayOpen"
            control={control}
            defaultValue={false}
            render={({ field: { onChange, value } }) => (
              <>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="sunOpen"
                    checked={value === true}
                    onChange={() => onChange(true)}
                    className="mr-1"
                  />
                  <label htmlFor="sunOpen" className="text-gray-700">운영함 / Open</label>
                </div>
                <div className="flex items-center ml-4">
                  <input
                    type="radio"
                    id="sunClosed"
                    checked={value === false}
                    onChange={() => onChange(false)}
                    className="mr-1"
                  />
                  <label htmlFor="sunClosed" className="text-gray-700">운영 안 함 / Closed</label>
                </div>
              </>
            )}
          />
        </div>
        
        {sundayOpen && (
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Controller
              name="operatingHours.sundayStart"
              control={control}
              defaultValue="9:00 AM"
              render={({ field }) => (
                <select
                  {...field}
                  className="border border-gray-300 rounded-md p-2 bg-white"
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              )}
            />
            <span className="text-gray-500">—</span>
            <Controller
              name="operatingHours.sundayEnd"
              control={control}
              defaultValue="2:00 PM"
              render={({ field }) => (
                <select
                  {...field}
                  className="border border-gray-300 rounded-md p-2 bg-white"
                >
                  {timeOptions.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
}