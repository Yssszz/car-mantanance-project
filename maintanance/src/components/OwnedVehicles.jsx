import "../css/OwnedVehicles.css"; //css
import BuildIcon from "@mui/icons-material/Build"; //icon
import AddIcon from "@mui/icons-material/Add";
import SpeedIcon from "@mui/icons-material/Speed";
import PinIcon from "@mui/icons-material/Pin"; // end ico n
import { useState, useEffect } from "react";
import { Chip } from "@mui/material";
import { Card, Text, Progress, Group, Button, Modal, Stack, TextInput } from "@mantine/core";
import { useNavigate } from "react-router-dom";

function OwnedVehicles() {
    const navigate = useNavigate(); // jump

    const [cars, SetCars] = useState(() => {
        const saved = localStorage.getItem("cars");
        if (saved) {
            return JSON.parse(saved); //string to object
        }
        return [
            { id: 1, brand: "Ferrari", model: "849 Testarossa", year: 2026, plate: "P 1", odometer: 12100, lastService: 10000, nextService: 13000, img: "https://r2.fivemanage.com/INqJLuvqvnMaDIlxPrNvZ/ferrari.png" },
            { id: 2, brand: "Ferrari", model: "Amalfi Spider", year: 2025, plate: "WXY 3400", odometer: 1424, lastService: 0, nextService: 14000, img: "https://r2.fivemanage.com/INqJLuvqvnMaDIlxPrNvZ/Untitled-202680618.39.06.png" },
        ];
    });

    const [opened, SetOpened] = useState(false); // modal open/close

    // modal form hold user type
    const [form, SetForm] = useState({
        brand: "",
        model: "",
        year: "",
        plate: "",
        odometer: "",
        img: "",
        lastService: "",
        nextService: "",
    });

    // remeber car im edit
    const [editId, SetEditId] = useState(null);

    // watch cars state
    useEffect(() => {
        localStorage.setItem("cars", JSON.stringify(cars)); //object to string
    }, [cars]);

    // Calculate Area...

    // Check Service Status
    const CheckStatus = (car) => {
        const remain = car.nextService - car.odometer;
        if (remain < 0) return { label: "OVERDUE", color: "error" };
        if (remain <= 1000) return { label: "SOON", color: "warning" };
        return { label: "UP TO DATE", color: "success" };
    };

    // service progressbar %
    const getServiceProgress = (car) => {
        const total = car.nextService - car.lastService;
        const used = car.odometer - car.lastService;
        return Math.min(Math.round((used / total) * 100), 100);
    };

    // Progressbar Color
    const getProgressColor = (progress) => {
        if (progress >= 90) return "red";
        if (progress >= 70) return "orange";
        return "#00ffdd";
    };

    // Click Event

    // add car, edit car
    const handleSave = () => {
        // block if empty
        if (!form.brand || !form.model || !form.year || !form.odometer) {
            alert("Please fill in Brand, Model, Year and Odometer");
            return;
        }

        if (editId === null) {
            // AddCar
            const newCar = {
                id: Date.now(),
                ...form,
                year: Number(form.year),
                odometer: Number(form.odometer),
                lastService: Number(form.lastService),
                nextService: Number(form.nextService),
            };
            SetCars([...cars, newCar]);
        } else {
            // Edit overwrite
            SetCars(
                cars.map((car) => {
                    if (car.id === editId) {
                        return {
                            ...car,
                            ...form,
                            year: Number(form.year),
                            odometer: Number(form.odometer),
                            lastService: Number(form.lastService),
                            nextService: Number(form.nextService),
                        };
                    }
                    return car;
                }),
            );
        }

        // close modal and empty form
        SetOpened(false);
        SetEditId(null);
        SetForm({ brand: "", model: "", year: "", plate: "", odometer: "", img: "", lastService: "", nextService: "" });
    };

    // 把这台车资料倒回表单 打开 modal
    // propgation = dont 跳过去details
    const handleEdit = (car, e) => {
        e.stopPropagation();
        SetForm({
            brand: car.brand,
            model: car.model,
            year: car.year,
            plate: car.plate,
            odometer: car.odometer,
            img: car.img,
            lastService: car.lastService,
            nextService: car.nextService,
        });
        SetEditId(car.id);
        SetOpened(true);
    };

    // Delete 车
    const handleDelete = (id, e) => {
        e.stopPropagation();
        SetCars(cars.filter((car) => car.id !== id));
    };

    return (
        <div className="garage-wrap">
            {/* modal */}
            <Modal opened={opened} onClose={() => false} title={editId === null ? "Add New Vehicles" : "Edit Vehicle"} centered>
                <Stack>
                    <Group grow>
                        <TextInput label="Brand" placeholder="Ferrari (Recommended)" withAsterisk value={form.brand} onChange={(e) => SetForm({ ...form, brand: e.currentTarget.value })} />
                        <TextInput label="Model" placeholder="LaFerrari" withAsterisk value={form.model} onChange={(e) => SetForm({ ...form, model: e.currentTarget.value })} />
                    </Group>
                    <Group grow>
                        <TextInput label="Years" placeholder="1969" withAsterisk value={form.year} onChange={(e) => SetForm({ ...form, year: e.currentTarget.value })} />
                        <TextInput label="Plate" placeholder="PPC 67" withAsterisk value={form.plate} onChange={(e) => SetForm({ ...form, plate: e.currentTarget.value })} />
                    </Group>
                    <Group grow>
                        <TextInput label="Odometer" placeholder="69" withAsterisk value={form.odometer} onChange={(e) => SetForm({ ...form, odometer: e.currentTarget.value })} />
                        <TextInput label="Image URL" placeholder="https://pics.com/image.png" withAsterisk value={form.img} onChange={(e) => SetForm({ ...form, img: e.currentTarget.value })} />
                    </Group>
                    <Group grow>
                        <TextInput label="Last Service" placeholder="69" withAsterisk value={form.lastService} onChange={(e) => SetForm({ ...form, lastService: e.currentTarget.value })} />
                        <TextInput label="Next Service" placeholder="69" withAsterisk value={form.nextService} onChange={(e) => SetForm({ ...form, nextService: e.currentTarget.value })} />
                    </Group>

                    <Group justify="center">
                        <Button variant="default" onClick={() => SetOpened(false)}>
                            Cancel
                        </Button>
                        <Button variant="filled" color="blue" onClick={handleSave}>
                            Save
                        </Button>
                    </Group>
                </Stack>
            </Modal>
            {/* modal habis */}

            {/* Button */}
            <Group justify="flex-end">
                <Button size="md" leftSection={<AddIcon />} variant="default" onClick={() => SetOpened(true)}>
                    Add Vehicles
                </Button>
            </Group>
            {/* Button Habis */}

            {/* Cars map */}
            <div className="garage">
                {cars.map((car) => {
                    // yay
                    const status = CheckStatus(car);
                    const progress = getServiceProgress(car);
                    const barColor = getProgressColor(progress);

                    return (
                        <Card radius="md" key={car.id} className="car-card" onClick={() => navigate(`/vehicle/${car.id}`)} style={{ cursor: "pointer" }}>
                            <div className="top">
                                <span className="car-brand">{car.brand}</span>
                                <Chip icon={<BuildIcon sx={{ fontSize: "15px !important" }} />} sx={{ fontFamily: '"fb", sans-serif' }} label={status.label} color={status.color} variant="outlined" size="small" />
                            </div>
                            <h1 className="car-name">{car.model}</h1>
                            <p className="car-year">{car.year}</p>
                            <img src={car.img} alt={car.model} className="car-img" />
                            <div className="details">
                                <Card style={{ fontSize: "15px" }}>
                                    <p style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                        <PinIcon />: {car.plate}
                                    </p>
                                </Card>
                                <Card style={{ fontSize: "15px" }}>
                                    <p style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                        <SpeedIcon sx={{ color: "yellow" }} />: {car.odometer} KM
                                    </p>
                                </Card>

                                <Button color="red" size="xs" onClick={(e) => handleDelete(car.id, e)}>
                                    Delete
                                </Button>
                                <Button size="xs" onClick={(e) => handleEdit(car, e)}>
                                    Edit
                                </Button>
                            </div>

                            {/* progressbar */}
                            <div className="progressbar">
                                <Card className="service-card" padding="md" radius="md">
                                    <Group justify="space-between" mb={8}>
                                        <Text fw={600} size="md">
                                            <BuildIcon sx={{ fontSize: "15px !important" }} /> Service Status
                                        </Text>
                                        <Text fw={700} size="md" c={barColor}>
                                            {progress}%
                                        </Text>
                                    </Group>
                                    <Progress color={barColor} value={progress} size="md" radius="xl" />
                                    <Text size="xs" c="dimmed" mt={8}>
                                        {status.label}
                                    </Text>
                                </Card>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

export default OwnedVehicles;
