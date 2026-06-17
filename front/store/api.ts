import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';


// Configuration de base
export const baseQuery = fetchBaseQuery({
 baseUrl: process.env.NEXT_PUBLIC_API_URL,
 prepareHeaders: (headers, { getState }) => {
  if (!headers.get('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  // header pour recevoir format ld+json dans la reponse front
     headers.set('Accept', 'application/ld+json');

    // Récupérer le token depuis localStorage 
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  },
});



    

   



 

  



