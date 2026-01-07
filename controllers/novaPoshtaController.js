import express from "express";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const NV_API_KEY = process.env.NV_API_KEY;

export const postRegion = async (req, res) => {
  try {
    const response = await axios.post("https://api.novaposhta.ua/v2.0/json/", {
      apiKey: NV_API_KEY,
      modelName: "Address",
      calledMethod: "getAreas",
      methodProperties: {},
    });
    res.status(200).json(response.data.data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Не вдалося отримати область" });
  }
};

export const postCities = async (req, res) => {
  try {
    const { areaRef } = req.params;
    const response = await axios.post("https://api.novaposhta.ua/v2.0/json/", {
      apiKey: NV_API_KEY,
      modelName: "Address",
      calledMethod: "getCities",
      methodProperties: { AreaRef: areaRef },
    });
    res.status(200).json(response.data.data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Не вдалося отримати міста" });
  }
};

export const postWarehouses = async (req, res) => {
  try {
    const { cityRef } = req.params;
    const response = await axios.post("https://api.novaposhta.ua/v2.0/json/", {
      apiKey: NV_API_KEY,
      modelName: "AddressGeneral",
      calledMethod: "getWarehouses",
      methodProperties: { CityRef: cityRef },
    });
    res.status(200).json(response.data.data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Не вдалося отримати відділення" });
  }
};
