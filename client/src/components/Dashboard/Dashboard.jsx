import React, { useEffect, useState } from 'react';
import {
    Container,
    Grid,
    Paper,
    Typography,
    Button,
    Card,
    CardContent,
    CardActions,
    Chip,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { meetingService } from '../../services/meetings';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import DeleteIcon from '@mui/icons-material/Delete';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [meetings, setMeetings] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [newMeeting, setNewMeeting] = useState({
        title: '',
        description: '',
        duration: 60
    });

    useEffect(() => {
        loadMeetings();
    }, []);

    const loadMeetings = async () => {
        try {
            const data = await meetingService.getMeetings();
            setMeetings(data.meetings || []);
        } catch (error) {
            console.error('Error loading meetings:', error);
        }
    };

    const handleCreateMeeting = async () => {
        try {
            await meetingService.createMeeting(newMeeting);
            setOpenDialog(false);
            loadMeetings();
            setNewMeeting({ title: '', description: '', duration: 60 });
        } catch (error) {
            console.error('Error creating meeting:', error);
        }
    };

    const handleJoinMeeting = (meetingId) => {
        navigate(`/meeting/${meetingId}`);
    };
    const handleDeleteMeeting = async (meetingId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту встречу?')) {
        try {
            await meetingService.deleteMeeting(meetingId);
            loadMeetings(); // обновить список
        } catch (error) {
            console.error('Error deleting meeting:', error);
            alert('Не удалось удалить встречу');
        }
    }
};

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'success';
            case 'scheduled': return 'primary';
            case 'ended': return 'default';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'active': return 'Активна';
            case 'scheduled': return 'Запланирована';
            case 'ended': return 'Завершена';
            case 'cancelled': return 'Отменена';
            default: return status;
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Paper sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h4">
                                Добро пожаловать, {user?.name}!
                            </Typography>
                            <Typography variant="subtitle1" color="textSecondary">
                                {user?.role === 'teacher' ? '👨‍🏫 Преподаватель' : '👨‍🎓 Студент'}
                            </Typography>
                        </Box>
                        {user?.role === 'teacher' && (
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => setOpenDialog(true)}
                            >
                                Создать встречу
                            </Button>
                        )}
                    </Paper>
                </Grid>

                <Grid item xs={12}>
                    <Typography variant="h5" gutterBottom>
                        Мои встречи
                    </Typography>
                    <Grid container spacing={2}>
                        {meetings.length > 0 ? (
                            meetings.map((meeting) => (
                                <Grid item xs={12} md={6} key={meeting.id}>
                                    <Card>
                                        <CardContent>
                                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                                <Typography variant="h6">
                                                    {meeting.title}
                                                </Typography>
                                                <Chip 
                                                    label={getStatusText(meeting.status)}
                                                    color={getStatusColor(meeting.status)}
                                                    size="small"
                                                />
                                            </Box>
                                            <Typography color="textSecondary" gutterBottom>
                                                {meeting.description || 'Нет описания'}
                                            </Typography>
                                            <Typography variant="body2">
                                                Длительность: {meeting.duration} мин
                                            </Typography>
                                            <Typography variant="body2">
                                                Участников: {meeting.participants?.length || 0}
                                            </Typography>
                                        </CardContent>
                                        <CardActions>
                                            <Button 
                                                size="small" 
                                                color="primary"
                                                startIcon={<VideoCallIcon />}
                                                onClick={() => handleJoinMeeting(meeting.id)}
                                                disabled={meeting.status === 'ended'}
                                            >
                                                Присоединиться
                                            </Button>
                                            {user?.role === 'teacher' && (
                                                <Button 
                                                    size="small" 
                                                    color="error"
                                                    startIcon={<DeleteIcon />}
                                                    onClick={() => handleDeleteMeeting(meeting.id)}
                                                >
                                                    Удалить
                                                </Button>
                                            )}
                                        </CardActions>
                                                                                
                                    </Card>
                                </Grid>
                            ))
                        ) : (
                            <Grid item xs={12}>
                                <Paper sx={{ p: 4, textAlign: 'center' }}>
                                    <Typography variant="body1" color="textSecondary">
                                        У вас пока нет встреч
                                    </Typography>
                                    {user?.role === 'teacher' && (
                                        <Button
                                            variant="contained"
                                            sx={{ mt: 2 }}
                                            onClick={() => setOpenDialog(true)}
                                        >
                                            Создать первую встречу
                                        </Button>
                                    )}
                                </Paper>
                            </Grid>
                        )}
                    </Grid>
                </Grid>
            </Grid>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Создать новую встречу</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Название встречи"
                        fullWidth
                        value={newMeeting.title}
                        onChange={(e) => setNewMeeting({...newMeeting, title: e.target.value})}
                        required
                    />
                    <TextField
                        margin="dense"
                        label="Описание"
                        fullWidth
                        multiline
                        rows={3}
                        value={newMeeting.description}
                        onChange={(e) => setNewMeeting({...newMeeting, description: e.target.value})}
                    />
                    <TextField
                        margin="dense"
                        label="Длительность (минут)"
                        type="number"
                        fullWidth
                        value={newMeeting.duration}
                        onChange={(e) => setNewMeeting({...newMeeting, duration: parseInt(e.target.value)})}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
                    <Button onClick={handleCreateMeeting} variant="contained">
                        Создать
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default Dashboard;