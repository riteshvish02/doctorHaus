import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchUserProfile } from '../store/actions/useraction'
import { useNavigate } from 'react-router-dom';
function Protectedroute({ children }) {
    const {
        user,
        loading,
        isAuthenticated,
        error
    } = useSelector((state) => state.User)
    const dispatch = useDispatch();
    const navigate = useNavigate();
    useEffect(() => {
        dispatch(fetchUserProfile());
    }, [dispatch])
    if (loading) return <p>Loading...</p>;
    return isAuthenticated && !error ? (
        <>
            {children}
        </>
    ) : navigate('/login'); 
}   

export default Protectedroute
