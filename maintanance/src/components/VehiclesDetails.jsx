import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button, Group, Card, Text, Stack, RingProgress, Modal, TextInput } from "@mantine/core";
import "../css/VehiclesDetails.css";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import PinIcon from "@mui/icons-material/Pin";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

function VehiclesDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    // state:开页面时从 localStorage 读进来 when open pages read localstorage
    const [cars, SetCars] = useState(() => {
        return JSON.parse(localStorage.getItem("cars"));
    });

    // bolean record
    const [recordOpened, SetRecordOpened] = useState(false);

    // form
    const [recordForm, SetRecordForm] = useState({
        date: "",
        odometer: "",
        type: "",
        cost: "",
        notes: "",
    });

    const [editRecordId, SetEditRecordId] = useState(null);

    // car change save localstorage
    useEffect(() => {
        localStorage.setItem("cars", JSON.stringify(cars));
    }, [cars]);

    // 从车找出current车
    const car = cars.find((c) => c.id === Number(id));

    // calculate area
    const getProgressColor = (progress) => {
        if (progress >= 90) return "red";
        if (progress >= 70) return "orange";
        return "#00ffdd";
    };

    const total = car.nextService - car.lastService;
    const used = car.odometer - car.lastService;
    const progress = Math.min(Math.round((used / total) * 100), 100);
    const barColor = getProgressColor(progress);
    const remain = car.nextService - car.odometer;

    // record all cost +
    const totalSpent = (car.records || []).reduce((sum, r) => sum + Number(r.cost), 0);

    // click event

    // new / edit
    const handleAddRecord = () => {
        if (!recordForm.date || !recordForm.type || !recordForm.odometer) {
            alert("Please fill in Date, Service Type and Odometer");
            return;
        }
        // cost cannot nagative
        if (Number(recordForm.cost) < 0) {
            alert("Cost cannot be negative");
            return;
        }
        // odometer cannot bellow current latest number
        const existingRecords = car.records || [];
        if (existingRecords.length > 0) {
            const maxOdometer = Math.max(...existingRecords.map((r) => r.odometer));
            if (Number(recordForm.odometer) < maxOdometer) {
                alert(`Odometer cannot be lower than the latest record (${maxOdometer} km)`);
                return;
            }
        }

        // when all ok
        if (editRecordId === null) {
            // new create new record
            const newRecord = {
                id: Date.now(),
                ...recordForm,
                odometer: Number(recordForm.odometer), //from string convert to number
                cost: Number(recordForm.cost),
            };
            SetCars(
                cars.map((c) => {
                    if (c.id === Number(id)) {
                        return {
                            ...c,
                            // 车的 odometer 跟着升级(只增不减)
                            odometer: Math.max(c.odometer, Number(recordForm.odometer)),
                            records: [...(c.records || []), newRecord],
                        };
                    }
                    return c;
                }),
            );
        } else {
            // edit
            SetCars(
                cars.map((c) => {
                    if (c.id === Number(id)) {
                        return {
                            ...c,
                            records: c.records.map((r) => {
                                if (r.id === editRecordId) {
                                    return {
                                        ...r,
                                        ...recordForm,
                                        odometer: Number(recordForm.odometer),
                                        cost: Number(recordForm.cost),
                                    };
                                }
                                return r;
                            }),
                        };
                    }
                    return c;
                }),
            );
        }

        // close modal clear form
        SetRecordOpened(false);
        SetEditRecordId(null);
        SetRecordForm({ date: "", odometer: "", type: "", cost: "", notes: "" });
    };

    // current的info倒回去form
    const handleEditRecord = (record) => {
        SetRecordForm({
            date: record.date,
            odometer: record.odometer,
            type: record.type,
            cost: record.cost,
            notes: record.notes,
        });
        SetEditRecordId(record.id);
        SetRecordOpened(true);
    };

    // delete
    const handleDeleteRecord = (recordId) => {
        SetCars(
            cars.map((c) => {
                if (c.id === Number(id)) {
                    return {
                        ...c,
                        records: c.records.filter((r) => r.id !== recordId),
                    };
                }
                return c;
            }),
        );
    };

    return (
        <Stack mx="100">
            <Modal opened={recordOpened} onClose={() => SetRecordOpened(false)} title={editRecordId === null ? "Add Service Record" : "Edit Service Record"} centered>
                <Stack>
                    <TextInput label="Date" type="date" withAsterisk value={recordForm.date} onChange={(e) => SetRecordForm({ ...recordForm, date: e.currentTarget.value })} />
                    <TextInput label="Odometer" withAsterisk placeholder="12000" value={recordForm.odometer} onChange={(e) => SetRecordForm({ ...recordForm, odometer: e.currentTarget.value })} />
                    <TextInput label="Service Type" withAsterisk placeholder="Oil Change" value={recordForm.type} onChange={(e) => SetRecordForm({ ...recordForm, type: e.currentTarget.value })} />
                    <TextInput label="Cost (RM)" withAsterisk placeholder="200" value={recordForm.cost} onChange={(e) => SetRecordForm({ ...recordForm, cost: e.currentTarget.value })} />
                    <TextInput label="Notes" placeholder="Optional" value={recordForm.notes} onChange={(e) => SetRecordForm({ ...recordForm, notes: e.currentTarget.value })} />
                    <Group justify="center">
                        <Button variant="default" onClick={() => SetRecordOpened(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddRecord}>Save</Button>
                    </Group>
                </Stack>
            </Modal>

            <Button variant="transparent" style={{ alignSelf: "flex-start" }} onClick={() => navigate("/")}>
                <ArrowBackIosIcon sx={{ fontSize: "15px !important" }} /> Back To Garage
            </Button>

            <Card className="car-det" withBorder padding="lg">
                <Group justify="space-between" align="center">
                    <Stack gap="sm">
                        <Text style={{ fontFamily: "fbt", color: "red" }} size="md">
                            {car.brand}
                        </Text>
                        <Text style={{ fontSize: "50px", fontFamily: "fb" }} fw={700}>
                            {car.model}
                        </Text>
                        <Group gap="md">
                            <Card withBorder padding="sm" radius="md" w="fit-content">
                                <Group gap="xs">
                                    <PinIcon />
                                    <Text style={{ color: "red" }}>{car.plate}</Text>
                                </Group>
                            </Card>
                            <Text style={{ fontFamily: "fbt" }} size="md">
                                {car.year}
                            </Text>
                        </Group>
                    </Stack>
                    <RingProgress
                        size={200}
                        thickness={15}
                        roundCaps
                        sections={[{ value: progress, color: barColor }]}
                        label={
                            <Stack gap={0} align="center">
                                <Text fw={700} size="lg" c={barColor}>
                                    {remain}
                                </Text>
                                <Text size="xs" c="dimmed" ta="center">
                                    KM TO SERVICE
                                </Text>
                            </Stack>
                        }
                    />
                </Group>
            </Card>

            <Group grow>
                <Card>
                    <Stack align="center">
                        <Text style={{ fontFamily: "sf" }} c="dimmed">
                            Current Odometer
                        </Text>
                        <Group>
                            <Text style={{ fontSize: "30px", fontFamily: "sf" }}>{car.odometer}</Text>
                            <Text c="dimmed">km</Text>
                        </Group>
                    </Stack>
                </Card>
                <Card>
                    <Stack align="center">
                        <Text style={{ fontFamily: "sf" }} c="dimmed">
                            Total Spent
                        </Text>
                        <Group>
                            <Text style={{ fontSize: "30px", fontFamily: "sf" }}>{totalSpent}</Text>
                            <Text c="dimmed">RM</Text>
                        </Group>
                    </Stack>
                </Card>
                <Card>
                    <Stack align="center">
                        <Text style={{ fontFamily: "sf" }} c="dimmed">
                            Service Records
                        </Text>
                        <Group>
                            <Text style={{ fontSize: "30px", fontFamily: "sf" }}>{(car.records || []).length}</Text>
                            <Text c="dimmed">Times</Text>
                        </Group>
                    </Stack>
                </Card>
            </Group>

            <Group justify="flex-end">
                <Button size="md" leftSection={<AddIcon />} variant="default" onClick={() => SetRecordOpened(true)}>
                    Add Record
                </Button>
            </Group>

            <Stack>
                {(car.records || []).map((record) => (
                    <Card key={record.id} withBorder style={{ borderLeft: "4px solid yellow", fontFamily: "sf" }}>
                        <Group>
                            <Stack gap={0}>
                                <Text size="xl">{record.date}</Text>
                            </Stack>
                            <Stack gap={0} style={{ flex: 1 }}>
                                <Text size="lg" fw={700}>
                                    {record.type}
                                </Text>
                                <Text c="dimmed">{record.notes}</Text>
                                <Text c="dimmed" size="xs">
                                    {record.odometer} km
                                </Text>
                            </Stack>
                            <Group>
                                <Stack gap={0} align="center">
                                    <Text>{record.cost}</Text>
                                    <Text c="dimmed">RM</Text>
                                </Stack>
                                <Button onClick={() => handleEditRecord(record)}>
                                    <EditIcon />
                                </Button>
                                <Button color="red" onClick={() => handleDeleteRecord(record.id)}>
                                    <DeleteIcon />
                                </Button>
                            </Group>
                        </Group>
                    </Card>
                ))}
            </Stack>
        </Stack>
    );
}

export default VehiclesDetails;
