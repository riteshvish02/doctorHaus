import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { store } from './store/store.js'
import { Provider } from 'react-redux'
import { SnackbarProvider } from 'notistack'
import { GoogleOAuthProvider } from '@react-oauth/google';
createRoot(document.getElementById('root')).render(
   <GoogleOAuthProvider clientId="405481912073-9im120in91tb09abb9hquo25pq2r8713.apps.googleusercontent.com">
      <BrowserRouter>
         <Provider store={store}>
            <SnackbarProvider
               maxSnack={3} // Optional: Controls max visible snackbars
               anchorOrigin={{ vertical: 'top', horizontal: 'right' }} // Optional: Toast position
            >
               <App />
            </SnackbarProvider>
         </Provider>
      </BrowserRouter>
   </GoogleOAuthProvider>
   ,
)
