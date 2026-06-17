import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import {  userApi } from "@/apis/User.api";
import {  materielApi } from "@/apis/Materiel.api";
import {  equipementApi } from "@/apis/Equipement.api";
import {  fournitureApi } from "@/apis/Fourniture.api";
import {  cuisineApi } from "@/apis/Cuisine.api";
import { menageApi } from "@/apis/Menage.api";
import { demandeApi} from "@/apis/Demande.api";
import { statsApi } from "@/apis/Stats.api";
import authReducer from "./authSlice";
import { attributionApi } from "@/apis/Attribution.api";
import { mouvementStockApi } from "@/apis/MouvementStock.api";
import { signalementApi } from "@/apis/Signalement.api";
import { notificationApi } from "@/apis/Notification.api";


export const store = configureStore({
  reducer: {
    [userApi.reducerPath]: userApi.reducer,
    [materielApi.reducerPath]: materielApi.reducer,
    [equipementApi.reducerPath]: equipementApi.reducer,
    [fournitureApi.reducerPath]: fournitureApi.reducer,
    [cuisineApi.reducerPath]: cuisineApi.reducer,
    [menageApi.reducerPath]: menageApi.reducer,
    [demandeApi.reducerPath]: demandeApi.reducer,
    [statsApi.reducerPath]: statsApi.reducer,
    [attributionApi.reducerPath]: attributionApi.reducer,
    [mouvementStockApi.reducerPath]: mouvementStockApi.reducer,
    [signalementApi.reducerPath]: signalementApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,

    auth: authReducer,          
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(userApi.middleware)
      .concat(materielApi.middleware)
      .concat(equipementApi.middleware)
      .concat(fournitureApi.middleware)
      .concat(cuisineApi.middleware)
      .concat(menageApi.middleware)
      .concat(demandeApi.middleware)
      .concat(statsApi.middleware)
      .concat(attributionApi.middleware)
      .concat(mouvementStockApi.middleware)
      .concat(signalementApi.middleware)
      .concat(notificationApi.middleware),


});

setupListeners(store.dispatch);

export type RootState   = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;