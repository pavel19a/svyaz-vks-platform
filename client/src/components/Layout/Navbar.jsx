import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import VideoCallIcon from '@mui/icons-material/VideoCall';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <AppBar position="static">
            <Toolbar>
                <VideoCallIcon sx={{ mr: 2 }} />
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                    Svyaz - Видеоконференции
                </Typography>
                {user ? (
                    <>
                        <Typography variant="body1" sx={{ mr: 2 }}>
                            {user.name} ({user.role === 'teacher' ? '👨‍🏫' : '👨‍🎓'})
                        </Typography>
                        <Button color="inherit" onClick={() => navigate('/dashboard')}>
                            Дашборд
                        </Button>
                        <Button color="inherit" onClick={logout}>
                            Выйти
                        </Button>
                    </>
                ) : (
                    <>
                        <Button color="inherit" onClick={() => navigate('/login')}>
                            Вход
                        </Button>
                        <Button color="inherit" onClick={() => navigate('/register')}>
                            Регистрация
                        </Button>
                    </>
                )}
            </Toolbar>
        </AppBar>
    );
};

export default Navbar;