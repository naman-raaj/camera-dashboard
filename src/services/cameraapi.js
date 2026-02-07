import axios from "axios";

const cameraAPI = axios.create({
  baseURL: "https://hiring-assignment.wobot.ai/api/v1",
  headers: {
    Authorization: "Bearer 4ApVMIn5sTxeW7GQ5VWeWiy",
    "Content-Type": "application/json",
  },
});

export const fetchCamerasAPI = async () => {
  const res = await cameraAPI.get("/fetch/cameras");


  const cameras =
    res?.data?.data?.cameras ||
    res?.data?.cameras ||
    res?.data ||
    [];

  return Array.isArray(cameras) ? cameras : [];
};


export const updateCameraStatusAPI = async (id, status) => {
  await cameraAPI.post("/update/camera/status", {
    id,
    status,
  });
};

export default cameraAPI;
