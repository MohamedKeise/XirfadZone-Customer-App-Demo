import React, { useState, useRef, useEffect } from 'react';
import {
    View, Text, Image, FlatList, ScrollView,
    TouchableOpacity, Dimensions, TextInput, StyleSheet, Animated, ImageBackground, StatusBar, Modal, KeyboardAvoidingView, Platform
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const headerImages = [
    require('../assets/header_images.png'),
    require('../assets/featured_technicians_images.jpg'),
    require('../assets/header_images.png'),
];

const categories = [
    { id: 1, name: 'AC CoolCare', icon: 'snowflake' },
    { id: 2, name: 'Carpenter', icon: 'tools' },
    { id: 3, name: 'Cleaning', icon: 'broom' },
    { id: 4, name: 'Cooking', icon: 'utensils' },
    { id: 5, name: 'Electrician', icon: 'bolt' },
    { id: 6, name: 'Painter', icon: 'paint-roller' },
    { id: 7, name: 'Plumber', icon: 'wrench' },
    { id: 8, name: 'Gardener', icon: 'seedling' },
    { id: 9, name: 'Mechanic', icon: 'car' },
    { id: 10, name: 'Tailor', icon: 'cut' },
    { id: 11, name: 'Technician', icon: 'cogs' },
    { id: 12, name: 'Welder', icon: 'fire' },
    { id: 13, name: 'Mason', icon: 'hard-hat' },
    { id: 14, name: 'Driver', icon: 'truck' },
    { id: 15, name: 'Babysitter', icon: 'baby' },
    { id: 16, name: 'IT Support', icon: 'laptop' },
];

const featuredTechnicians = [
    {
        id: 1,
        name: 'Kaahin Muuse Kaahin',
        rating: 4.7,
        reviews: 85,
        skill: 'Plumbing',
        image: require('../assets/Kaahin Muuse Kaahin.png'),
    },
    {
        id: 2,
        name: 'Mukhtaar',
        rating: 4.5,
        reviews: 70,
        skill: 'Electrician',
        image: require('../assets/Mukhtaar.jpg'),
    },
    {
        id: 3,
        name: 'Abdirahmaan Ali Jama',
        rating: 4.9,
        reviews: 120,
        skill: 'Carpentry',
        image: require('../assets/Abdirahmaaan_Ali_Jama.png'),
    },
    {
        id: 4,
        name: 'Ayaanle Mohamed Raabi',
        rating: 4.8,
        reviews: 105,
        skill: 'Painting',
        image: require('../assets/Ayaanle Mohamed Raabi.png'),
    },
    {
        id: 5,
        name: 'Hamse Abdi Ducaale',
        rating: 4.6,
        reviews: 95,
        skill: 'Air Conditioning',
        image: require('../assets/Hamse Abdi Ducaale.png'),
    },
];


const featuredServices = [
    {
        id: 1,
        name: 'Water Heater Installation',
        technicians: 25,
        image: require('../assets/featured_Services_images.jpg'),
    },
    {
        id: 2,
        name: 'Water Heater Installation',
        technicians: 25,
        image: require('../assets/featured_Services_images.jpg'),
    },
    {
        id: 3,
        name: 'Water Heater Installation',
        technicians: 25,
        image: require('../assets/featured_Services_images.jpg'),
    },
    {
        id: 4,
        name: 'Water Heater Installation',
        technicians: 25,
        image: require('../assets/featured_Services_images.jpg'),
    }
];

const HomeScreen = () => {
    const navigation = useNavigation();
    const scrollViewRef = useRef();
    const [activeSlide, setActiveSlide] = useState(0);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [services, setServices] = useState([]);
    const glowAnim = useRef(new Animated.Value(0.6)).current;
    const [modalVisible, setModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');

    // Modal fade-in animation
    const modalAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                }),
                Animated.timing(glowAnim, {
                    toValue: 0.6,
                    duration: 1500,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    useEffect(() => {
        setTimeout(() => {
            setServices(featuredServices);
        }, 100);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            scrollViewRef.current?.scrollTo({
                x: (activeSlide + 1) % headerImages.length * width,
                animated: true,
            });
            setActiveSlide((prev) => (prev + 1) % headerImages.length);
        }, 4000);
        return () => clearInterval(interval);
    }, [activeSlide]);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
        }).start();
    }, []);

    // Modal fade-in effect
    useEffect(() => {
        if (modalVisible) {
            Animated.timing(modalAnim, {
                toValue: 1,
                duration: 250,
                useNativeDriver: true,
            }).start();
        } else {
            modalAnim.setValue(0);
        }
    }, [modalVisible]);

    const handleScroll = (event) => {
        const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
        setActiveSlide(slideIndex);
    };

    // Filter categories based on search text
    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <ScrollView style={styles.container}>
            {/* Header Section */}
            <StatusBar backgroundColor={'#5e60b7'} barStyle="light-content" />
            <View style={styles.header}>
                <ScrollView
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    ref={scrollViewRef}
                    onScroll={handleScroll}
                >
                    {headerImages.map((image, index) => (
                        <Image key={index} source={image} style={styles.headerImage} />
                    ))}
                </ScrollView>

                <View style={styles.dotsContainer}>
                    {headerImages.map((_, index) => (
                        <View key={index} style={[styles.dot, activeSlide === index && styles.activeDot]} />
                    ))}
                </View>
                <TouchableOpacity
                    style={styles.notificationIcon}
                    onPress={() => navigation.navigate('Notification')}
                >
                    <Ionicons name="notifications-outline" size={24} color="#5e60b7" />
                </TouchableOpacity>
            </View>

            {/* Search & Services Available */}
            <View style={styles.searchContainer}>
                <LinearGradient
                    colors={['#6A0DAD', '#5e60b7']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.searchGradient}
                >
                    <Ionicons name="search-outline" size={22} style={styles.searchIcon} />
                    <TextInput
                        placeholder="All services available"
                        placeholderTextColor="#fff"
                        style={styles.searchInput}
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                    <TouchableOpacity style={styles.searchButton}>
                        <Ionicons name="settings-outline" size={24} style={styles.searchButtonIcon} />
                    </TouchableOpacity>
                </LinearGradient>
            </View>

            {/* Categories Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Available Services</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.categoriesContainer}>
                {filteredCategories.slice(0, 8).length === 0 ? (
                    <Text style={{ color: '#aaa', textAlign: 'center', width: '100%', marginTop: 20 }}>
                        That service is not available
                    </Text>
                ) : (
                    filteredCategories.slice(0, 8).map((item) => (
                        <Animated.View key={item.id} style={[styles.categoryItem, { opacity: fadeAnim }]}>
                            <View style={styles.categoryIconCircle}>
                                <FontAwesome5 name={item.icon} size={24} color="#5e60b7" />
                            </View>
                            <Text style={styles.categoryText}>{item.name}</Text>
                        </Animated.View>
                    ))
                )}
            </View>

            {/* Modal for All Categories */}
            <Modal
                visible={modalVisible}
                animationType="none"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={{ flex: 1 }}
                >
                    <View style={styles.modalOverlay}>
                        <BlurView intensity={35} tint="light" style={StyleSheet.absoluteFill} />
                        <Animated.View
                            style={[
                                styles.modalContentImproved,
                                {
                                    opacity: modalAnim,
                                    transform: [
                                        {
                                            translateY: modalAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [40, 0],
                                            }),
                                        },
                                    ],
                                },
                            ]}
                        >
                            {/* Drag Indicator */}
                            <View style={styles.dragIndicator} />

                            {/* Sticky Modal Header */}
                            <View style={styles.modalHeaderSticky}>
                                <Text style={styles.modalTitle}>All Categories</Text>
                                <TouchableOpacity
                                    style={styles.closeButton}
                                    onPress={() => setModalVisible(false)}
                                    activeOpacity={0.7}
                                >
                                    <LinearGradient
                                        colors={['#6A0DAD', '#5e60b7']}
                                        style={styles.closeButtonGradient}
                                    >
                                        <Ionicons name="close" size={22} color="#fff" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                            <View style={{ height: 1, backgroundColor: '#ececec', marginBottom: 8 }} />
                            {/* Search Bar */}
                            <View style={styles.modalSearchBar}>
                                <Ionicons name="search-outline" size={18} color="#5e60b7" style={{ marginRight: 8 }} />
                                <TextInput
                                    placeholder="Search categories..."
                                    placeholderTextColor="#aaa"
                                    style={styles.modalSearchInput}
                                    value={searchText}
                                    onChangeText={setSearchText}
                                />
                            </View>
                            {/* Categories List */}
                            <FlatList
                                data={filteredCategories}
                                numColumns={4}
                                keyExtractor={item => item.id.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity style={styles.modalCategoryItem} activeOpacity={0.7}>
                                        <View style={styles.modalCategoryIconCircle}>
                                            <FontAwesome5 name={item.icon} size={22} color="#5e60b7" />
                                        </View>
                                        <Text style={styles.modalCategoryText}>{item.name}</Text>
                                    </TouchableOpacity>
                                )}
                                contentContainerStyle={{ marginTop: 10, paddingBottom: 10 }}
                                ListEmptyComponent={
                                    <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 30 }}>No categories found</Text>
                                }
                            />
                        </Animated.View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* Featured Technicians */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Featured Technicians</Text>
                <TouchableOpacity>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={featuredTechnicians}
                renderItem={({ item }) => (
                    <View style={styles.technicianCard}>
                        <Image source={item.image} style={styles.technicianImage} />
                        <Text style={styles.technicianName}>{item.name}</Text>
                        <Text style={styles.technicianSkill}>{item.skill}</Text>
                        <View style={styles.ratingRow}>
                            <FontAwesome5 name="star" size={14} color="#f4b400" />
                            <Text style={styles.ratingText}>{item.rating} ({item.reviews} reviews)</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Services')}
                        >
                            <LinearGradient colors={['#6A0DAD', '#5e60b7']} style={styles.bookNow}>
                                <Text style={styles.bookNowText}>Book Now</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                )}
                keyExtractor={(item) => item.id.toString()}
            />

            {/* Available Services */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Featured Services</Text>
                <TouchableOpacity>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={services}
                extraData={services}
                renderItem={({ item }) => (
                    <View style={styles.serviceCard}>
                        <Image source={item.image} style={styles.serviceImage} />
                        {item.name && (
                            <View style={styles.serviceTag}>
                                <Text style={styles.serviceTagText}>{item.name}</Text>
                            </View>
                        )}
                        <Text style={styles.serviceTechnicians}>
                            {item.technicians} Technicians Available
                        </Text>
                    </View>
                )}
                keyExtractor={(item) => item.id.toString()}
            />

            {/* Divider */}
            <View style={styles.dividerContainer}>
                <Animated.View style={[styles.gradientLine, { opacity: glowAnim }]} />
                <Text style={styles.dividerText}>XirfadZone - Xilli Kasta, Xirfad Kasta</Text>
                <Animated.View style={[styles.gradientLine, { opacity: glowAnim }]} />
            </View>

            {/* Post Your Request Section */}
            <View style={styles.requestSection}>
                <ImageBackground
                    source={require('../assets/cleaning-bg.jpg')}
                    style={styles.requestBackground}
                    resizeMode="cover"
                >
                    <View style={styles.overlay}>
                        <Text style={styles.requestText}>
                            Post your request, and we'll do our best to fulfill it
                        </Text>
                        <TouchableOpacity
                            style={styles.requestButton}
                            onPress={() => console.log('Navigate to request screen')}
                        >
                            <Ionicons name="add-outline" size={24} color="#fff" />
                            <Text style={styles.buttonText}>New Request</Text>
                        </TouchableOpacity>
                    </View>
                </ImageBackground>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8'
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
        paddingHorizontal: 5
    },
    gradientLine: {
        flex: 1,
        height: 3,
        backgroundColor: '#5e60b7',
        borderRadius: 3,
        shadowColor: '#5e60b7',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
    },
    dividerText: {
        fontSize: 14,
        color: '#5e60b7',
        fontWeight: 'bold',
        textAlign: 'center',
        letterSpacing: 1.3,
        paddingHorizontal: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        borderRadius: 5,
        shadowColor: '#5e60b7',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    header: {
        position: 'relative',
        marginBottom: -14
    },
    headerImage: {
        width: width,
        height: 225,
        resizeMode: 'cover',
        borderBottomLeftRadius: 16,
        borderBottomRightRadius: 16
    },
    dotsContainer: {
        position: 'absolute',
        bottom: 15,
        flexDirection: 'row',
        alignSelf: 'center'
    },
    dot: {
        width: 20,
        height: 6,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        margin: 4
    },
    activeDot: {
        backgroundColor: '#F6F7F9',
        width: 35,
        height: 6,
    },
    notificationIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 50,
        elevation: 3
    },
    searchContainer: {
        margin: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 5,
        overflow: 'hidden',
        borderRadius: 25
    },
    searchGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 25
    },
    searchIcon: {
        marginRight: 10,
        color: '#fff'
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#fff',
        paddingVertical: 5
    },
    searchButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        padding: 10,
        borderRadius: 25,
        marginLeft: 10
    },
    searchButtonIcon: {
        color: 'white'
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 15,
        marginTop: 20
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
    },
    viewAll: {
        color: '#5e60b7',
    },
    categoriesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        marginTop: 9
    },
    categoryItem: {
        alignItems: 'center',
        width: '23%',
        marginVertical: 15
    },
    categoryIconCircle: {
        backgroundColor: '#E8EAF6',
        padding: 18,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2
    },
    categoryText: {
        marginTop: 8,
        fontSize: 13,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#333'
    },
    technicianCard: {
        backgroundColor: 'white',
        padding: 15,
        marginHorizontal: 10,
        borderRadius: 15,
        alignItems: 'center',
        elevation: 4,
        width: 200,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        marginBottom: 10,
        marginTop: 10,
        shadowOffset: { width: 0, height: 3 }
    },
    technicianImage: {
        width: 101,
        height: 101,
        borderRadius: 55,
        marginBottom: 10
    },
    technicianName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
    },
    technicianSkill: {
        fontSize: 14,
        color: 'gray'
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5
    },
    ratingText: {
        marginLeft: 5,
        fontSize: 14,
        color: '#333'
    },
    bookNow: {
        backgroundColor: '#5e60b7',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 16,
        marginTop: 10
    },
    bookNowText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold'
    },
    serviceCard: {
        backgroundColor: 'white',
        padding: 12,
        marginHorizontal: 10,
        borderRadius: 15,
        alignItems: 'center',
        height: 190,
        width: 240,
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 3 },
        marginTop: 6,
        marginBottom: 10,
    },
    serviceImage: {
        width: '100%',
        height: 120,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        resizeMode: 'cover'
    },
    serviceTag: {
        backgroundColor: '#5e60b7',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 20,
        position: 'absolute',
        top: 10,
        left: 10
    },
    serviceTagText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold'
    },
    serviceTechnicians: {
        fontSize: 14,
        marginTop: 5,
        color: 'gray'
    },
    bottomTabContainer: {
        flexDirection: 'row',
        height: 65,
        width: '90%',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 40,
        position: 'absolute',
        bottom: 15,
        alignSelf: 'center',
        justifyContent: 'space-around',
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    raisedIcon: {
        transform: [{ translateY: -20 }],
    },
    activeBackground: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderRadius: 40,
        bottom: 5,
        alignSelf: 'center',
    },
    iconContainer: {
        width: 50,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    waterDroplet: {
        backgroundColor: '#ffffff',
        borderRadius: 50,
        width: 53,
        height: 53,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        borderWidth: 2,
        borderColor: '#C58FEF',
    },
    label: {
        fontSize: 11,
        color: '#777',
        fontWeight: 'bold',
    },
    selectedLabel: {
        color: '#6A0DAD',
    },
    requestSection: {
        width: '115%',
        alignSelf: 'center',
        marginBottom: 100,
    },
    requestBackground: {
        width: '115%',
        height: 190,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    overlay: {
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    requestText: {
        color: '#fff',
        fontSize: 18,
        marginBottom: 15,
        maxWidth: '80%',
    },
    requestButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#5e60b7',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        marginLeft: 10,
        fontWeight: 'bold',
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.22)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContentImproved: {
        backgroundColor: '#fff',
        borderRadius: 22,
        padding: 18,
        width: '94%',
        maxHeight: '85%',
        elevation: 16,
        shadowColor: '#6A0DAD',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 18,
        borderWidth: 1.2,
        borderColor: '#ececec',
        overflow: 'hidden',
    },
    // Drag indicator style
    dragIndicator: {
        width: 45,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#e0e0e0',
        alignSelf: 'center',
        marginBottom: 10,
        marginTop: 2,
        opacity: 0.7,
    },
    // Sticky header for modal
    modalHeaderSticky: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        backgroundColor: '#fff',
        zIndex: 2,
        paddingBottom: 4,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#5e60b7',
        letterSpacing: 0.5,
    },
    closeButton: {
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 2,
    },
    closeButtonGradient: {
        padding: 7,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 32,
        minHeight: 32,
    },
    modalSearchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F3F7',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 7,
        marginBottom: 10,
        marginTop: 2,
        borderWidth: 1,
        borderColor: '#ececec',
    },
    modalSearchInput: {
        flex: 1,
        fontSize: 15,
        color: '#333',
        paddingVertical: 2,
    },
    modalCategoryItem: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '25%',
        marginVertical: 15,
    },
    modalCategoryIconCircle: {
        backgroundColor: '#E8EAF6',
        padding: 15,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        marginBottom: 6,
    },
    modalCategoryText: {
        fontSize: 12.5,
        fontWeight: 'bold',
        color: '#5e60b7',
        textAlign: 'center',
    },
});

export default HomeScreen;