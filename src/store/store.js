import { configureStore } from '@reduxjs/toolkit'
import userReducer from './reducers/usersReducer'
import HospitalReducer from './reducers/hospitalReducer'
export const store = configureStore({
  reducer: {
    User: userReducer,
    Hospital: HospitalReducer
  },
})