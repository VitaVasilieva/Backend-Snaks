import express from "express";
import {
  postCities,
  postRegion,
  postWarehouses,
} from "../controllers/novaPoshtaController.js";

const router = express.Router();

router.get("/cities/:areaRef", postCities);
router.get("/region", postRegion);
router.get("/warehouses/:cityRef", postWarehouses);

export default router;
