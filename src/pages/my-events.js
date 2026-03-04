// src/pages/my-events.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import {
  Box,
  Heading,
  Text,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  Button,
  Spinner,
  Flex,
  IconButton,
  useToast,
  Badge,
  VStack,
  HStack,
  Icon,
} from '@chakra-ui/react';
import { AddIcon, ArrowForwardIcon } from '@chakra-ui/icons';
import { FiLogOut } from 'react-icons/fi';

export default function MyEvents() {
  const router = useRouter();
  const toast = useToast();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token') || '';
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setMessage('請先登入');
      setLoading(false);
      return;
    }

    const fetchMyEvents = async () => {
      setLoading(true);
      setMessage('');

      try {
        const res = await axios.get('http://127.0.0.1:8000/my_events', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setActivities(res.data || []);
        if (res.data.length === 0) {
          setMessage('你暫時未建立任何活動');
        }
      } catch (err) {
        toast({
          title: '載入失敗',
          description: err.response?.data?.detail || err.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMyEvents();
  }, [token, toast]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    setToken('');
    toast({
      title: '已登出',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
    router.push('/');
  };

  if (loading) {
    return (
      <Flex minH="100vh" align="center" justify="center" bgGradient="linear(to-br, blue.50, purple.50)">
        <Spinner thickness="4px" speed="0.65s" emptyColor="gray.200" color="blue.500" size="xl" />
      </Flex>
    );
  }

  return (
    <Box minH="100vh" bgGradient="linear(to-br, blue.50, purple.50, pink.50)" p={{ base: 6, md: 10 }}>
      <Box maxW="7xl" mx="auto">
        {/* 標題與操作 */}
        <Flex justify="space-between" align="center" mb={10} flexDir={{ base: 'column', md: 'row' }} gap={6}>
          <Heading size={{ base: '2xl', md: '3xl' }} color="gray.800">
            我的活動
          </Heading>

          <HStack spacing={4}>
            <Button
              colorScheme="green"
              size="lg"
              leftIcon={<AddIcon />}
              onClick={() => router.push('/create-event')}
            >
              建立新活動
            </Button>
            <IconButton
              aria-label="登出"
              icon={<FiLogOut />}
              colorScheme="red"
              variant="outline"
              size="lg"
              onClick={handleLogout}
            />
          </HStack>
        </Flex>

        {/* 訊息 */}
        {message && (
          <Box mb={8} textAlign="center">
            <Text fontSize="xl" color="gray.600" fontWeight="medium">
              {message}
            </Text>
          </Box>
        )}

        {/* 活動列表 */}
        {activities.length === 0 ? (
          <Flex direction="column" align="center" justify="center" py={20} bg="whiteAlpha.800" rounded="2xl" shadow="xl">
            <Text fontSize="2xl" color="gray.600" mb={6}>
              你暫時未建立任何活動
            </Text>
            <Button
              colorScheme="green"
              size="lg"
              leftIcon={<AddIcon />}
              onClick={() => router.push('/create-event')}
            >
              立即建立新活動
            </Button>
          </Flex>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8}>
            {activities.map((activity) => (
              <Card
                key={activity.event_id}
                overflow="hidden"
                shadow="md"
                borderRadius="2xl"
                transition="all 0.3s"
                _hover={{ transform: 'translateY(-8px)', shadow: '2xl', cursor: 'pointer' }}
                onClick={() => router.push(`/manage/${activity.event_id}`)}
              >
                <CardBody p={6}>
                  <Heading size="md" mb={3} color="gray.800" noOfLines={2}>
                    {activity.name || '未命名活動'}
                  </Heading>

                  <Text fontSize="sm" color="gray.600" mb={4}>
                    建立時間：{activity.created_at ? new Date(activity.created_at).toLocaleDateString('zh-HK') : '未知'}
                  </Text>

                  <Badge colorScheme="blue" fontSize="md" px={3} py={1}>
                    照片數：{activity.photos_count || 0}
                  </Badge>
                </CardBody>

                <CardFooter bg="gray.50" py={4} px={6}>
                  <Button
                    colorScheme="blue"
                    variant="ghost"
                    w="full"
                    rightIcon={<ArrowForwardIcon />}
                  >
                    進入管理
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </SimpleGrid>
        )}

        {/* 底部固定建立按鈕 */}
        <Box position="fixed" bottom={6} left="50%" transform="translateX(-50%)" zIndex={10}>
          <Button
            colorScheme="green"
            size="lg"
            leftIcon={<AddIcon />}
            shadow="xl"
            onClick={() => router.push('/create-event')}
          >
            建立新活動
          </Button>
        </Box>
      </Box>
    </Box>
  );
}