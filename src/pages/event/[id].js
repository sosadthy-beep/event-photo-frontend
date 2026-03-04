// src/pages/event/[id].js
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Webcam from 'react-webcam';
import axios from 'axios';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  Box,
  Heading,
  Text,
  Button,
  Flex,
  SimpleGrid,
  Image,
  Spinner,
  useToast,
  IconButton,
  Center,
  VStack,
  Alert,
  AlertIcon,
  AlertDescription,
  Card,
  CardBody,
  CardFooter,
} from '@chakra-ui/react';
import { DownloadIcon, RepeatIcon } from '@chakra-ui/icons';

export default function EventParticipant() {
  const router = useRouter();
  const { id } = router.query;
  const webcamRef = useRef(null);
  const toast = useToast();

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [logoUrl, setLogoUrl] = useState('https://via.placeholder.com/180x180/3182ce/ffffff?text=活動Logo'); // 預設 Logo

  // 載入活動 Logo 及資料
  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/get_event_info/${id}`);
        // 從後端取得 logo_url（若無則用預設）
        setLogoUrl(res.data.logo_url || 'https://via.placeholder.com/180x180/3182ce/ffffff?text=活動Logo');
      } catch (err) {
        console.error('載入活動資訊失敗:', err);
        // 若失敗，用預設 Logo
      }
    };

    fetchEvent();
  }, [id]);

  const captureAndSearch = async () => {
    if (!id) {
      toast({
        title: '活動 ID 無效',
        description: '請掃描正確的 QR Code',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    setMessage('正在搜尋你的照片...');
    setPhotos([]);

    try {
      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) {
        throw new Error('無法捕捉照片，請允許相機權限');
      }

      const blob = await (await fetch(imageSrc)).blob();
      const formData = new FormData();
      formData.append('selfie', blob, 'selfie.jpg');

      const res = await axios.post(`http://127.0.0.1:8000/find_photos/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.photos?.length > 0) {
        setPhotos(res.data.photos);
        toast({
          title: '搜尋成功',
          description: `找到 ${res.data.photos.length} 張含你的照片`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      } else {
        setMessage(res.data.message || '未找到匹配照片，請再試一次');
      }
    } catch (err) {
      toast({
        title: '搜尋失敗',
        description: err.message || '網路錯誤，請檢查連線',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadPhoto = (url, index) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `活動照片_${index + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    if (!photos.length) return;

    photos.forEach((url, index) => {
      downloadPhoto(url, index);
    });

    toast({
      title: '開始下載',
      description: `正在下載 ${photos.length} 張照片`,
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box minH="100vh" bgGradient="linear(to-br, blue.50, purple.50, pink.50)" p={{ base: 4, md: 8, lg: 12 }}>
      <Box maxW="5xl" mx="auto">
        {/* 活動 Logo */}
        <Center mb={8}>
          <Box
            bg="white"
            p={5}
            rounded="full"
            shadow="2xl"
            borderWidth="5px"
            borderColor="white"
          >
            <Image
              src={logoUrl}
              alt="活動 Logo"
              boxSize={{ base: '140px', md: '180px' }}
              objectFit="contain"
              rounded="full"
            />
          </Box>
        </Center>

        {/* 標題 */}
        <Heading
          textAlign="center"
          size={{ base: '2xl', md: '3xl' }}
          mb={8}
          bgGradient="linear(to-r, blue.600, purple.600)"
          bgClip="text"
        >
          自拍找照片 - 活動 ID: {id || '載入中...'}
        </Heading>

        {/* 訊息 */}
        {message && (
          <Alert status="info" variant="subtle" mb={6} borderRadius="lg">
            <AlertIcon />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {/* Webcam 預覽 + 按鈕 */}
        <Card shadow="2xl" borderRadius="2xl" overflow="hidden" mb={12}>
          <CardBody p={{ base: 4, md: 10 }}>
            <Flex direction="column" align="center">
              <Box
                borderRadius="2xl"
                overflow="hidden"
                boxShadow="2xl"
                mb={8}
                w="full"
                maxW="700px"
              >
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ facingMode: 'user' }}
                  style={{ width: '100%', borderRadius: 'inherit' }}
                />
              </Box>

              <Button
                colorScheme="blue"
                size="xl"
                isLoading={loading}
                loadingText="搜尋中..."
                leftIcon={<RepeatIcon />}
                onClick={captureAndSearch}
                w={{ base: 'full', md: 'auto' }}
                px={12}
                py={8}
                fontSize="2xl"
                shadow="lg"
                _hover={{ transform: 'scale(1.05)', transition: '0.2s' }}
              >
                自拍並搜尋我的照片
              </Button>
            </Flex>
          </CardBody>
        </Card>

        {/* 搜尋結果 */}
        {photos.length > 0 && (
          <Box>
            <Flex justify="space-between" align="center" mb={8} flexDir={{ base: 'column', md: 'row' }} gap={6}>
              <Heading size="lg" color="gray.800">
                找到 {photos.length} 張含你的照片
              </Heading>
              <Button
                colorScheme="green"
                leftIcon={<DownloadIcon />}
                onClick={downloadAll}
                size="lg"
              >
                全部下載 (JPG)
              </Button>
            </Flex>

            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={6}>
              {photos.map((url, index) => (
                <Card
                  key={index}
                  overflow="hidden"
                  shadow="md"
                  borderRadius="xl"
                  transition="all 0.3s"
                  _hover={{ transform: 'scale(1.05)', shadow: 'xl' }}
                >
                  <Image
                    src={url}
                    alt={`匹配照片 ${index + 1}`}
                    w="full"
                    h="240px"
                    objectFit="cover"
                  />
                  <CardFooter textAlign="center" bg="gray.50" flexDir="column" p={4}>
                    <Text fontWeight="medium" color="gray.700" mb={3}>
                      照片 {index + 1}
                    </Text>
                    <Button
                      size="sm"
                      colorScheme="blue"
                      variant="solid"
                      leftIcon={<DownloadIcon />}
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `活動照片_${index + 1}.jpg`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                    >
                      下載這張
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Box>
    </Box>
  );
}