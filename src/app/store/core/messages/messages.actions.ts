import { createAction } from "@ngrx/store";
import { payload } from "../../../utils/ngrx-creators";

export const successMessage = createAction('[DB Event Action] Get successful message', payload<{ message: string }>());

export const failureMessage = createAction('[DB Event Action] Get failure message', payload<{ message: string }>());
