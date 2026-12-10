-- KOCHAAN live database setup (schema + products + admin)
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS=0;

-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `passwordHash` VARCHAR(191) NULL,
    `role` ENUM('CUSTOMER', 'STAFF', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Address` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `line1` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `postal` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `subtitle` VARCHAR(191) NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `concentration` VARCHAR(191) NOT NULL,
    `priceCents` INTEGER NOT NULL,
    `compareAtCents` INTEGER NULL,
    `sizeMl` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `isBestSeller` BOOLEAN NOT NULL DEFAULT false,
    `stock` INTEGER NOT NULL DEFAULT 0,
    `imageKey` VARCHAR(191) NULL,
    `notesTop` VARCHAR(191) NULL,
    `notesHeart` VARCHAR(191) NULL,
    `notesBase` VARCHAR(191) NULL,
    `tags` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Product_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Review` (
    `id` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `author` VARCHAR(191) NOT NULL,
    `rating` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `body` TEXT NOT NULL,
    `verified` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Review_productId_userId_key`(`productId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PasswordReset` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PasswordReset_tokenHash_key`(`tokenHash`),
    INDEX `PasswordReset_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Wishlist` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Wishlist_userId_productId_key`(`userId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Coupon` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `percentOff` INTEGER NULL,
    `amountOffCents` INTEGER NULL,
    `minSubtotalCents` INTEGER NOT NULL DEFAULT 0,
    `maxRedemptions` INTEGER NULL,
    `timesUsed` INTEGER NOT NULL DEFAULT 0,
    `expiresAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Coupon_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Subscriber` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Subscriber_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Order` (
    `id` VARCHAR(191) NOT NULL,
    `number` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `email` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `subtotalCents` INTEGER NOT NULL,
    `discountCents` INTEGER NOT NULL DEFAULT 0,
    `shippingCents` INTEGER NOT NULL DEFAULT 0,
    `taxCents` INTEGER NOT NULL DEFAULT 0,
    `totalCents` INTEGER NOT NULL,
    `couponCode` VARCHAR(191) NULL,
    `shippingName` VARCHAR(191) NOT NULL,
    `shippingLine1` VARCHAR(191) NOT NULL,
    `shippingCity` VARCHAR(191) NOT NULL,
    `shippingPostal` VARCHAR(191) NOT NULL,
    `shippingCountry` VARCHAR(191) NOT NULL,
    `shippingPhone` VARCHAR(191) NULL,
    `carrier` VARCHAR(191) NULL,
    `trackingNumber` VARCHAR(191) NULL,
    `stockReserved` BOOLEAN NOT NULL DEFAULT false,
    `stripePaymentIntentId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Order_number_key`(`number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderEvent` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'PAID', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') NOT NULL,
    `note` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderLine` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,
    `qty` INTEGER NOT NULL,
    `unitPriceCents` INTEGER NOT NULL,
    `engraving` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Address` ADD CONSTRAINT `Address_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_couponCode_fkey` FOREIGN KEY (`couponCode`) REFERENCES `Coupon`(`code`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderEvent` ADD CONSTRAINT `OrderEvent_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderLine` ADD CONSTRAINT `OrderLine_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderLine` ADD CONSTRAINT `OrderLine_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;


INSERT INTO `Product` (`id`, `slug`, `name`, `subtitle`, `description`, `category`, `concentration`, `priceCents`, `compareAtCents`, `sizeMl`, `isActive`, `isFeatured`, `isBestSeller`, `stock`, `imageKey`, `notesTop`, `notesHeart`, `notesBase`, `tags`, `createdAt`, `updatedAt`) VALUES
  ('cmv1eubic0000vik44i1ydqtw', 'noir-oud', 'Noir Oud', 'Smoky Woody Amber', 'A commanding extrait built around rare Laotian oud. Smoky birch tar and saffron open onto a heart of damask rose, settling into amber, leather and a whisper of vanilla. Hand-filled in numbered editions.', 'Oud', 'Extrait de Parfum', 28900, NULL, 100, 0, 1, 0, 14, '/products/kochaan-black.jpg', 'Saffron, Birch Tar, Pink Pepper', 'Damask Rose, Papyrus', 'Laotian Oud, Amber, Leather, Vanilla', 'smoky,woody,amber,oud', '2026-10-09 20:20:57', '2026-12-09 15:54:29'),
  ('cmv1eubic0001vik4djkofu7x', 'royal-oud-intense', 'Royal Oud Intense', 'Animalic Oud', 'Our most opulent composition. Cambodian oud with civet-soft warmth, dark honey and toasted cedar. For evenings that require an entrance.', 'Oud', 'Extrait de Parfum', 42500, NULL, 100, 0, 1, 0, 6, '/products/kochaan-black.jpg', 'Dark Honey, Nutmeg', 'Cambodian Oud, Cedarwood', 'Civet, Ambergris, Sandalwood', 'oud,animalic,rich', '2026-10-09 20:20:57', '2026-12-09 15:54:29'),
  ('cmv1eubic0002vik4adrj0gt7', 'rose-attar-supreme', 'Rose Attar Supreme', 'Rose Saffron', 'Taif rose distilled the traditional way, blended with saffron and a drop of oud. Traditional attar craftsmanship in a modern flacon.', 'Attar', 'Attar Concentrate', 19500, NULL, 50, 0, 1, 0, 20, '/products/kochaan-cream.jpg', 'Taif Rose, Saffron', 'Rose Absolute', 'Oud Chips, Musk', 'rose,attar,traditional', '2026-10-09 20:20:57', '2026-12-09 15:54:29'),
  ('cmv1eubic0003vik4icnde3nq', 'amber-obsidian', 'Amber Obsidian', 'Amber Vanilla', 'Warm amber resin with Madagascan vanilla and a vein of smoked papyrus. The signature ember glow, bottled.', 'Extrait', 'Eau de Parfum Intense', 21500, NULL, 100, 0, 1, 0, 11, '/products/kochaan-cream.jpg', 'Smoked Papyrus, Bergamot', 'Amber Resin, Tonka', 'Madagascan Vanilla, Benzoin', 'amber,vanilla,warm', '2026-10-09 20:20:57', '2026-12-09 15:54:29'),
  ('cmx99g9va0004lqg6x68x8cb2', 'blue-horizon', 'Blue Horizon', 'Fresh · Spicy · Energetic · Sophisticated', 'A refreshing fragrance inspired by endless horizons and the freedom of the open sky. Blue Horizon blends invigorating freshness with an elegant spicy touch, creating a perfect balance of energy, confidence, and sophistication. Fresh yet bold, it leaves a captivating impression that lasts. Fresh energy. Bold confidence. Endless horizons.', 'Extrait', 'Extrait de Parfum', 11000, NULL, 100, 1, 1, 0, 18, '/products/blue-horizon.jpg', 'Bergamot, Mandarin, Sea Salt', 'Neroli, Lavender, Green Herbs', NULL, 'fresh,spicy,energetic,sophisticated', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vb0005lqg6iao07d6l', 'desert-king', 'Desert King', 'Smoky · Oud · Bold · Intense · Luxurious', 'A powerful fragrance inspired by the mystery and majesty of the desert. Desert King combines the deep, captivating richness of smoky oud with a bold and commanding character. Intense, luxurious, and unforgettable, this fragrance is made for those who carry confidence and leave a lasting impression. Rule with confidence. Leave a legacy.', 'Oud', 'Extrait de Parfum', 11000, NULL, 100, 1, 1, 1, 12, '/products/desert-king.jpg', 'Saffron, Cardamom, Black Pepper', 'Amber Resin, Cinnamon, Rose', NULL, 'smoky,oud,bold,intense,luxurious', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vc0006lqg688cnuzum', 'velvet-rose', 'Velvet Rose', 'Floral · Fresh · Soft · Elegant · Romantic', 'A beautiful expression of elegance, softness, and femininity. Velvet Rose blends delicate floral notes with a refreshing touch, creating a graceful and captivating fragrance. Fresh, romantic, and effortlessly luxurious, it leaves a beautiful impression wherever you go. Elegance in every bloom.', 'Rose', 'Extrait de Parfum', 10000, NULL, 100, 1, 1, 0, 20, '/products/velvet-rose.jpg', 'Pink Pepper, Bergamot', 'Damask Rose, Peony', NULL, 'floral,fresh,soft,elegant,romantic', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vd0007lqg6qvjglr4a', 'imperial-1997', 'Imperial 1997', 'Warm · Smoky · Rich · Sophisticated', 'A fragrance of timeless luxury, elegance, and mystery. Imperial 1997 opens the door to a rich, sophisticated world where warm amber meets the deep, smoky character of black tea. Its smooth amber base creates a warm, sensual finish, while smoky black tea adds depth, strength, and unforgettable character. A timeless scent. An unforgettable presence.', 'Extrait', 'Extrait de Parfum', 10000, NULL, 100, 1, 1, 1, 9, '/products/imperial-1997.jpg', 'Bergamot, Nutmeg', 'Tobacco Leaf, Sandalwood', 'Amber & Smoky Black Tea', 'warm,smoky,rich,sophisticated,amber,black tea', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vf0008lqg6v2t5a1lo', 'golden-rose', 'Golden Rose', 'Amber · Floral · Warm · Elegant · Unisex', 'A luxurious unisex fragrance where the warmth of amber meets the beauty of elegant floral notes. Golden Rose creates a beautiful balance of warmth, softness, and sophistication. Rich yet refreshing, this captivating scent is designed for those who appreciate timeless elegance and effortless luxury. Where warmth meets elegance.', 'Rose', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 15, '/products/golden-rose.jpg', 'Bergamot, Honey', 'Taif Rose, Orange Blossom', NULL, 'amber,floral,warm,elegant,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vh0009lqg6uz4jahft', 'dark-storm', 'Dark Storm', 'Warm · Electrifying · Bold · Intense · Mysterious', 'A bold and captivating fragrance inspired by the power of a storm. Dark Storm combines deep warmth with an electrifying character, creating an intense and magnetic scent. Mysterious, powerful, and unforgettable, it is made for those who dare to stand out. Feel the power. Own the moment.', 'Extrait', 'Extrait de Parfum', 10000, NULL, 100, 1, 0, 0, 14, '/products/dark-storm.jpg', 'Bergamot, Black Pepper', 'Oud, Vetiver', NULL, 'warm,electrifying,bold,intense,mysterious', '2026-12-04 17:31:38', '2026-12-09 19:13:06'),
  ('cmx99g9vi000alqg6fbv3f16c', 'silk-oud', 'Silk Oud', 'Bergamot · Laotian Oud · Guaiac Wood · Woody · Smoky', 'An elegant blend of freshness, luxury, and woody sophistication. Silk Oud opens with the bright, refreshing touch of bergamot, followed by the rich, distinctive character of Laotian oud. Guaiac wood adds a smooth, smoky depth, creating a beautifully balanced fragrance that feels both refined and powerful. Smooth elegance. Deep character. Timeless luxury.', 'Oud', 'Extrait de Parfum', 9000, NULL, 100, 1, 1, 0, 10, '/products/silk-oud.jpg', 'Saffron, Bergamot', 'Oud, Cashmere Woods', 'Laotian Oud & Guaiac Wood', 'bergamot,laotian oud,guaiac wood,woody,smoky', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vj000blqg6vl7kzim4', 'golden-night', 'Golden Night', 'Amber · Woody · Warm · Smooth · Unisex', 'A captivating unisex fragrance that celebrates warmth, depth, and timeless elegance. Golden Night blends rich amber with sophisticated woody notes, creating a smooth, sensual, and beautifully balanced scent. Mysterious yet inviting, it is perfect for those who appreciate luxury and effortless sophistication. A touch of gold. A night to remember.', 'Extrait', 'Extrait de Parfum', 11000, NULL, 100, 1, 1, 0, 16, '/products/golden-night.jpg', 'Bergamot, Pink Pepper', 'Amber, Tonka Bean', NULL, 'amber,woody,warm,smooth,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vk000clqg6ht38lw85', 'musk-111', 'Musk 111', 'Clean · Musky · Sweet · Soft · Fresh', 'A beautifully balanced fragrance that captures the essence of pure elegance. Musk 111 combines clean, soft musk with a delicate sweetness, creating a fresh, comforting, and addictive scent. Smooth and effortlessly sophisticated, it is perfect for everyday wear and every occasion. Pure freshness. Endless attraction.', 'Attar', 'Extrait de Parfum', 8000, NULL, 100, 1, 0, 0, 25, '/products/musk-111.jpg', 'Aldehydes, Bergamot', 'White Musk, Iris', NULL, 'clean,musky,sweet,soft,fresh', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vl000dlqg6l0k6dnx1', 'noir-intense', 'Noir Intense', 'Fresh · Woody · Black Tea · Refined · Unisex', 'A sophisticated unisex fragrance that blends refreshing freshness with deep woody elegance. Noir Intense opens with a clean, invigorating character before revealing a rich black tea finish that adds mystery, depth, and refinement. Smooth, distinctive, and effortlessly luxurious, it is a fragrance that leaves a lasting impression. Fresh beginnings. Dark elegance.', 'Extrait', 'Extrait de Parfum', 8000, NULL, 100, 1, 0, 1, 11, '/products/noir-intense.jpg', 'Black Pepper, Smoked Birch', 'Oud, Incense', 'Black Tea', 'fresh,woody,black tea,refined,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vm000elqg6pw3qah8r', 'wild-rose', 'Wild Rose', 'Spicy · Musky · Warm · Bold · Unisex', 'A captivating unisex fragrance that blends intriguing spicy notes with the sensual warmth of musk. Wild Rose creates a bold yet elegant scent, balancing intensity with smooth sophistication. Mysterious, distinctive, and effortlessly attractive, it is made for those who love to stand out. Unleash your bold side.', 'Rose', 'Extrait de Parfum', 8000, NULL, 100, 1, 0, 0, 22, '/products/wild-rose.jpg', 'Green Leaves, Pink Pepper', 'Wild Rose, Geranium', 'Musk', 'spicy,musky,warm,bold,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vn000flqg61eqtf71w', 'royal-legend', 'Royal Legend', 'Spicy · Woody · Warm · Intense · Sophisticated', 'A powerful fragrance crafted for those who appreciate boldness and timeless luxury. Royal Legend combines rich spicy accords with deep woody notes, creating an intense, elegant, and commanding scent. Sophisticated yet daring, this fragrance leaves a memorable impression of confidence and distinction. Born to stand out. Made to be legendary.', 'Oud', 'Extrait de Parfum', 12000, NULL, 100, 1, 1, 1, 6, '/products/royal-legend.jpg', 'Saffron, Rose', 'Cambodian Oud, Sandalwood', NULL, 'spicy,woody,warm,intense,sophisticated', '2026-12-04 17:31:38', '2026-12-09 19:08:01'),
  ('cmx99g9vo000glqg6vmclewcm', 'green-valley', 'Green Valley', 'Cool Air · Crisp Green Grass · Fresh · Green · Refreshing', 'A refreshing fragrance inspired by the beauty of nature and the freshness of open green landscapes. Green Valley captures the feeling of cool, crisp air blended with the clean, vibrant scent of freshly cut green grass. Light, refreshing, and uplifting, it brings a breath of nature to every moment. Breathe in nature. Feel the freshness.', 'Extrait', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 19, '/products/green-valley.jpg', 'Bergamot, Mint', 'Fig Leaf, Cut Grass', 'Crisp Green Grass', 'cool air,crisp green grass,fresh,green,refreshing', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vp000hlqg6lxpauq9z', 'silver-peak', 'Silver Peak', 'Sandalwood · Dry Musk · Cool Green Tea · Woody · Fresh', 'A refined fragrance inspired by the cool elegance of mountain air. Silver Peak blends the creamy warmth of sandalwood with dry, sophisticated musk and the refreshing character of cool green tea. Smooth, clean, and effortlessly elegant, this fragrance creates a calm yet unforgettable presence. Pure sophistication. Cool elegance.', 'Extrait', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 13, '/products/silver-peak.jpg', 'Juniper, Bergamot', 'Iris, Cedar', 'Sandalwood, Dry Musk & Cool Green Tea', 'sandalwood,dry musk,cool green tea,woody,fresh', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vq000ilqg6bz6yweuf', 'royal-crown', 'Royal Crown', 'Woody · Spicy · Sweet · Warm · Unisex', 'A luxurious unisex fragrance that embodies power, elegance, and royal sophistication. Royal Crown blends rich woody notes with captivating spices and a touch of sweetness, creating a perfectly balanced scent that is both bold and smooth. Warm, distinctive, and unforgettable, it is made for those who carry themselves with confidence and class. Wear the crown. Own the moment.', 'Oud', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 8, '/products/royal-crown.jpg', 'Saffron, Incense', 'Oud, Amber', NULL, 'woody,spicy,sweet,warm,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vr000jlqg6ujx6mk9l', 'pink-dream', 'Pink Dream', 'Rich Rose · Soft · Musky · Woody · Elegant', 'A dreamy and elegant fragrance that captures the beauty of romance and softness. Pink Dream reveals a rich, captivating rose heart, surrounded by a delicate blend of softness and warmth. Its smooth, musky woody base creates a comforting and sophisticated finish, leaving a graceful and unforgettable impression. A touch of romance. A dream of elegance.', 'Rose', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 24, '/products/pink-dream.jpg', 'Lychee, Raspberry', 'Peony, Rose', 'Musky Woody', 'rich rose,soft,musky,woody,elegant', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vs000klqg64aokdlro', 'oud-legend', 'Oud Legend', 'Spicy Saffron · Sweet Praline · Rich Leather · Warm · Intense', 'A bold and luxurious fragrance that tells a story of power, richness, and timeless elegance. Oud Legend opens with the warm, exotic spice of saffron, followed by the irresistible sweetness of praline. Rich leather adds depth and a sophisticated edge, creating an intense and unforgettable fragrance for those who appreciate true luxury. A fragrance worthy of a legend.', 'Oud', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 1, 7, '/products/oud-legend.jpg', 'Dark Honey, Bergamot', 'Laotian Oud, Patchouli', 'Rich Leather', 'spicy saffron,sweet praline,rich leather,warm,intense', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vt000llqg6obg2bbxl', 'golden-vanilla', 'Golden Vanilla', 'Bright Citrus · Warm Spices · Woody · Fresh · Sophisticated', 'A radiant and sophisticated fragrance that blends sparkling citrus with the warmth of aromatic spices and rich woody notes. Golden Vanilla creates a beautiful balance of freshness, warmth, and depth. Smooth, inviting, and effortlessly luxurious, this fragrance leaves a golden impression wherever you go. A golden touch of warmth and elegance.', 'Extrait', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 1, 17, '/products/golden-vanilla.jpg', 'Almond, Bergamot', 'Madagascan Vanilla, Tonka', NULL, 'bright citrus,warm spices,woody,fresh,sophisticated', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vu000mlqg6o69mchm4', 'silver-stallion', 'Silver Stallion', 'Sweet · Woody · Amber · Warm · Sophisticated', 'A powerful yet sophisticated fragrance that captures the perfect balance of sweetness, warmth, and woody elegance. Silver Stallion blends smooth amber with rich woody accords and a touch of sweetness, creating a captivating and refined scent. Bold, confident, and unforgettable, it is made for those who leave a lasting impression. Strength in every note. Elegance in every moment.', 'Extrait', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 12, '/products/silver-stallion.jpg', 'Birch Tar, Bergamot', 'Saddle Leather, Iris', 'Amber', 'sweet,woody,amber,warm,sophisticated', '2026-12-04 17:31:38', '2026-12-09 15:54:29'),
  ('cmx99g9vu000nlqg60ufet9dz', 'wild-passion', 'Wild Passion', 'Woody · Fruity · Bold · Fresh · Unisex', 'A daring unisex fragrance that brings together vibrant fruity notes and rich woody accords. Wild Passion creates an exciting contrast of juicy freshness and deep, warm sophistication. Bold, energetic, and irresistibly captivating, this fragrance is made for those who embrace their individuality and are not afraid to stand out. Dare to be different. Live with passion.', 'Rose', 'Extrait de Parfum', 12000, NULL, 100, 1, 0, 0, 21, '/products/wild-passion.jpg', 'Passionfruit, Chili', 'Jasmine, Rose', 'Warm Woods', 'woody,fruity,bold,fresh,unisex', '2026-12-04 17:31:38', '2026-12-09 15:54:29');

INSERT INTO `Review` (`id`, `productId`, `userId`, `author`, `rating`, `title`, `body`, `verified`, `createdAt`) VALUES
  ('cmxgb6l56000klqu5wxvm2ptp', 'cmx99g9vd0007lqg6qvjglr4a', NULL, 'Irfan M.', 5, 'Extraordinary depth', 'Wore it to a wedding and was asked twice what I had on. The amber and black tea are warm and smoky, never harsh.', 0, '2026-12-09 15:54:29'),
  ('cmxgb6l56000llqu58nbactqj', 'cmx99g9vd0007lqg6qvjglr4a', NULL, 'Sana R.', 5, 'Signature material', 'My husband and I now fight over the bottle. Longevity is 12+ hours on skin.', 0, '2026-12-09 15:54:29'),
  ('cmxgb6l56000mlqu5yd13qzgj', 'cmx99g9vb0005lqg6iao07d6l', NULL, 'Daniyal K.', 5, 'Commanding', 'Rich smoky oud with a dry edge. One spray is plenty for the evening.', 0, '2026-12-09 15:54:29'),
  ('cmxgb6l56000nlqu5xprm5fzp', 'cmx99g9vc0006lqg688cnuzum', NULL, 'Zoya A.', 5, 'Soft and expensive', 'Fresh rose that stays close to the skin. Compliments every time.', 0, '2026-12-09 15:54:29');

INSERT INTO `Coupon` (`id`, `code`, `percentOff`, `amountOffCents`, `minSubtotalCents`, `maxRedemptions`, `timesUsed`, `expiresAt`, `isActive`) VALUES
  ('cmv1eubih0004vik4weoywqw8', 'KOCHAAN10', 10, NULL, 0, NULL, 1, NULL, 1),
  ('cmv1eubih0005vik439ohqtnm', 'WELCOME15', 15, NULL, 10000, NULL, 0, NULL, 1),
  ('cmv1eubih0006vik4zxk42bar', 'EID20', 20, NULL, 20000, NULL, 0, NULL, 1);

INSERT INTO `User` (`id`, `email`, `name`, `passwordHash`, `role`, `createdAt`) VALUES
  ('admin_kochaan_root', 'kochaansslb@gmail.com', 'KOCHAAN Admin', '$2b$12$bU0FRNNSl0UmZ6HLsop.i.8MpodfICDJXEAVqVY2lWLetV9UYsqvG', 'ADMIN', '2026-12-10 18:02:00');

SET FOREIGN_KEY_CHECKS=1;
