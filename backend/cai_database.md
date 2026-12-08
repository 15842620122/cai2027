# cai_db 数据库建模脚本
# 大连山野植物识别系统 - 完整重建脚本
# MySQL 8.0+ / 9.x 兼容，utf8mb4

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP DATABASE IF EXISTS cai_db;
CREATE DATABASE cai_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cai_db;

-- ============================================================
-- 1. cai_category 分类树（科属）
-- ============================================================
DROP TABLE IF EXISTS cai_category;
CREATE TABLE cai_category (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name        VARCHAR(64)  NOT NULL COMMENT '科名',
    parent_id   INT UNSIGNED DEFAULT NULL COMMENT '父分类ID（顶层为NULL）',
    sort_order  INT          NOT NULL DEFAULT 0 COMMENT '排序序号',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='植物分类科属表';

-- ============================================================
-- 2. cai_plant 植物
-- ============================================================
DROP TABLE IF EXISTS cai_plant;
CREATE TABLE cai_plant (
    id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name            VARCHAR(64)   NOT NULL COMMENT '植物中文名',
    family_id       INT UNSIGNED  NOT NULL COMMENT '分类科ID FK→cai_category',
    leaf_shape      VARCHAR(32)   NOT NULL COMMENT '叶形: 卵形/披针形/掌状/线形/圆形/倒卵形/椭圆形/羽状分裂/心形/剑形/戟形',
    leaf_arrangement VARCHAR(16)  NOT NULL COMMENT '叶序: 互生/对生/轮生/簇生/基生',
    flower_color    VARCHAR(16)   NOT NULL COMMENT '花色: 白/黄/紫/红/绿/蓝/粉',
    inflorescence   VARCHAR(16)   NOT NULL COMMENT '花序: 伞形/穗状/头状/总状/单生/圆锥/聚伞/葇荑',
    life_form       VARCHAR(16)   NOT NULL COMMENT '生活型: 草本/灌木/乔木/藤本',
    habitat         VARCHAR(64)   NOT NULL COMMENT '栖息地',
    image           VARCHAR(256)  DEFAULT NULL COMMENT '图片路径',
    description     TEXT          COMMENT '形态特征描述',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_family (family_id),
    KEY idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='植物信息表';

-- ============================================================
-- 3. cai_user 用户
-- ============================================================
DROP TABLE IF EXISTS cai_user;
CREATE TABLE cai_user (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    username     VARCHAR(64)  NOT NULL COMMENT '登录账号',
    password_hash VARCHAR(128) NOT NULL COMMENT 'SHA256 密码哈希',
    role         VARCHAR(16)  NOT NULL DEFAULT 'user' COMMENT 'user=普通用户 / admin=管理员',
    nickname     VARCHAR(64)  DEFAULT NULL COMMENT '昵称',
    avatar       VARCHAR(256) DEFAULT NULL COMMENT '头像路径',
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================================
-- 4. cai_collection 收藏
-- ============================================================
DROP TABLE IF EXISTS cai_collection;
CREATE TABLE cai_collection (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id    INT UNSIGNED NOT NULL COMMENT 'FK→cai_user',
    plant_id   INT UNSIGNED NOT NULL COMMENT 'FK→cai_plant',
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_plant (user_id, plant_id),
    KEY idx_plant (plant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户收藏植物表';

-- ============================================================
-- 种子数据: cai_category
-- ============================================================
INSERT INTO cai_category (id, name, parent_id, sort_order) VALUES
(1,  '堇菜科',   NULL, 1),
(2,  '菊科',     NULL, 2),
(3,  '车前科',   NULL, 3),
(4,  '禾本科',   NULL, 4),
(5,  '蔷薇科',   NULL, 5),
(6,  '茄科',     NULL, 6),
(7,  '豆科',     NULL, 7),
(8,  '伞形科',   NULL, 8),
(9,  '十字花科', NULL, 9),
(10, '藤黄科',   NULL, 10);

-- ============================================================
-- 种子数据: cai_plant（25 种大连周边山野常见植物）
-- ============================================================
INSERT INTO cai_plant (name, family_id, leaf_shape, leaf_arrangement, flower_color, inflorescence, life_form, habitat, image, description) VALUES
('紫花地丁',  1, '披针形', '基生', '紫', '单生',   '草本', '山野路边湿润处', NULL, '多年生草本，叶基生呈莲座状，披针形，花紫色单生，春季常见全草入药。'),
('蒲公英',    2, '倒披针形','基生', '黄', '头状',   '草本', '田野荒地路边',   NULL, '多年生草本，全株含白色乳汁，叶基生莲座状，花金黄，瘦果具冠毛随风飘散。'),
('车前草',    3, '卵形',   '基生', '绿', '穗状',   '草本', '路旁田边湿地',   NULL, '一年生草本，叶基生卵形，叶脉明显，穗状花序细长直立，全草入药清热利尿。'),
('结缕草',    4, '线形',   '互生', '绿', '总状',   '草本', '山坡草地',       NULL, '多年生草本，具匍匐根茎，叶线形，总状花序，固土能力强，大连山坡常见。'),
('野草莓',    5, '倒卵形', '互生', '白', '聚伞',   '草本', '林下阴地山坡',   NULL, '多年生草本，掌状三出复叶，花白色，果红色可食，大连山林常见。'),
('苍耳',      2, '卵形',   '互生', '绿', '头状',   '草本', '田边路旁荒地',   NULL, '一年生草本，叶三角状卵形，具粗齿，瘦果具钩刺易粘附衣物。'),
('龙葵',      6, '卵形',   '互生', '白', '伞形',   '草本', '田野荒地村边',   NULL, '一年生草本，叶卵形，花白色伞形花序，果球形黑色有光泽，全草含龙葵碱。'),
('狗尾草',    4, '线形',   '互生', '绿', '圆锥',   '草本', '路边田边荒地',   NULL, '一年生草本，叶线形，圆锥花序呈狗尾状弯垂，是麦田主要杂草之一。'),
('刺槐',      7, '卵形',   '互生', '白', '总状',   '乔木', '山坡林缘路旁',   NULL, '落叶乔木，羽状复叶，花白色总状花序下垂，花期4-5月，大连山野广为栽培。'),
('艾蒿',      2, '羽状分裂','互生','绿', '头状',   '草本', '路旁荒野沟边',   NULL, '多年生草本，叶二回羽状深裂，背面密被白毛，头状花序，全草含芳香油。'),
('荠菜',      9, '倒披针形','基生','白', '总状',   '草本', '田野路边荒地',   NULL, '一年生或二年生草本，叶基生莲座状，花白色总状花序，角果倒三角形。'),
('地黄',      3, '长圆形','基生', '紫', '总状',   '草本', '山坡路旁荒地',   NULL, '多年生草本，叶基生长圆形，总状花序，花紫红色，根入药为熟地黄。'),
('月见草',    10,'披针形', '互生', '黄', '穗状',   '草本', '海滨荒地山坡',   NULL, '一年生或二年生草本，叶披针形，花黄色穗状花序，傍晚开放，大连海滨常见。'),
('葛藤',      7, '卵形',   '互生', '紫', '总状',   '藤本', '山林边缘路旁',   NULL, '木质藤本，羽状复叶，花紫红色总状花序下垂，块根发达可食可入药。'),
('白茅',      4, '线形',   '互生', '白', '圆锥',   '草本', '山坡荒地路旁',   NULL, '多年生草本，具长匍匐根状茎，叶线形，圆锥花序银白色，固土先锋植物。'),
('牛筋草',    4, '线形',   '互生', '绿', '穗状',   '草本', '路旁田间荒草地', NULL, '一年生草本，叶线形，穗状花序数枚指状排列，根系发达耐旱耐践踏。'),
('黄花蒿',    2, '羽状分裂','互生','黄', '头状',   '草本', '路旁荒地山坡',   NULL, '一年生草本，叶三回羽状深裂，花黄色头状花序，全草含青蒿素可入药。'),
('茵陈蒿',    2, '羽状分裂','互生','绿', '头状',   '草本', '山坡路旁沙滩',   NULL, '半灌木状草本，叶一至三回羽状深裂，密被灰白色绢毛，花小头状花序。'),
('一枝黄花',  2, '披针形', '互生', '黄', '头状',   '草本', '山坡林缘路旁',   NULL, '多年生草本，叶披针形，头状花序排成圆锥状，花金黄色。'),
('小飞蓬',    2, '倒披针形','互生','白', '头状',   '草本', '田野荒地路旁',   NULL, '一年生草本，叶倒披针形，头状花序密集，舌状花白色先端略带紫。'),
('紫菀',      2, '椭圆形', '互生', '紫', '头状',   '草本', '山坡草地林缘',   NULL, '多年生草本，叶椭圆形，头状花序排成伞房状，舌状花紫色管状花黄色。'),
('大蓟',      2, '羽状分裂','互生','紫', '头状',   '草本', '山野路边荒地',   NULL, '多年生草本，叶羽状深裂，边缘具刺，头状花序大，花紫色。'),
('小蓟',      2, '长圆形', '互生', '紫', '头状',   '草本', '田野路旁山坡',   NULL, '多年生草本，叶长圆形边缘具刺，头状花序较细，花紫红色。'),
('泽兰',      2, '卵形',   '对生', '白', '头状',   '草本', '山野湿地沟边',   NULL, '多年生草本，叶对生卵形，头状花序排成伞房状，花白色或带紫。'),
('凤仙花',    3, '披针形', '互生', '红', '单生',   '草本', '山坡路旁沟边',   NULL, '一年生草本，叶披针形，花红色单生或数朵簇生，花瓣水红色形似凤仙。');

-- ============================================================
-- 种子数据: cai_user
-- SHA256 使用 Node.js crypto.createHash('sha256') 计算
-- ============================================================
INSERT INTO cai_user (username, password_hash, role, nickname, avatar) VALUES
('admin',  '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'admin', '超级管理员', NULL),
('user1',  'e606e38b0d8c19b24cf0ee3808183162ea7cd63ff7912dbb22b5e803286b4446', 'user', '山野行者',   NULL),
('user2',  'b8c871d486f147a9d99be27ab59c64c8781bb53c0472afd9804cbe00e174f648', 'user', '草木之心',   NULL),
('user3',  '5ab82e0b9aafe583fa34498def3e876988746fe823c6af038a997bb1053e1eab', 'user', '大连猎人',   NULL),
('user4',  'fd8745886e65fef0b57c6b162f64b04ef5cba6bba1b36160aa3f9b8d16daa037', 'user', '山花烂漫',   NULL),
('user5',  'eef820f8dbc3bbbec163ae2f9fa85e70803bbdce6d838e714c626b952724354b', 'user', '植物百科',   NULL),
('user6',  'c9684d997a3012043d434bff8507ab10f911526c3da8e614ca6a82de6bab5e70', 'user', '蒲公英',     NULL),
('user7',  '8e1f3c80ee6aa2f7ce5a353944347a993e90748ee63c70ab7b32cb8f13094c03', 'user', '刺槐',       NULL);

-- ============================================================
-- 种子数据: cai_collection（8 条）
-- ============================================================
INSERT INTO cai_collection (user_id, plant_id) VALUES
(2, 1),
(2, 2),
(2, 13),
(3, 5),
(3, 9),
(4, 21),
(5, 17),
(7, 9);

SET FOREIGN_KEY_CHECKS = 1;

-- 2026-12-03 ���� image_url �ֶ�
ALTER TABLE cai_plant ADD COLUMN image_url VARCHAR(255) DEFAULT NULL;
UPDATE cai_plant SET image_url = CONCAT('/images/', ((id-1) % 17) + 1, '.jpg');


-- 2026-12-03 精准图片-植物映射（用户确认 4~17.jpg 对应关系）
UPDATE cai_plant SET image_url='/images/12.jpg' WHERE id=1;  -- 紫花地丁
UPDATE cai_plant SET image_url='/images/6.jpg'  WHERE id=2;  -- 蒲公英
UPDATE cai_plant SET image_url='/images/16.jpg' WHERE id=3; -- 车前草
UPDATE cai_plant SET image_url='/images/8.jpg'  WHERE id=4;  -- 结缕草
UPDATE cai_plant SET image_url='/images/13.jpg' WHERE id=5;  -- 野草莓
UPDATE cai_plant SET image_url='/images/11.jpg' WHERE id=6;  -- 苍耳
UPDATE cai_plant SET image_url='/images/10.jpg' WHERE id=7;  -- 龙葵
UPDATE cai_plant SET image_url='/images/14.jpg' WHERE id=8;  -- 狗尾草
UPDATE cai_plant SET image_url='/images/15.jpg' WHERE id=9;  -- 刺槐
UPDATE cai_plant SET image_url='/images/17.jpg' WHERE id=10; -- 艾蒿
UPDATE cai_plant SET image_url='/images/5.jpg'  WHERE id=11; -- 荠菜
UPDATE cai_plant SET image_url='/images/7.jpg'  WHERE id=12; -- 地黄
UPDATE cai_plant SET image_url='/images/4.jpg'  WHERE id=13; -- 月见草
UPDATE cai_plant SET image_url='/images/9.jpg'  WHERE id=14; -- 葛藤
UPDATE cai_plant SET image_url='/images/14.jpg' WHERE id=15; -- 白茅(禾本科循环)
UPDATE cai_plant SET image_url='/images/14.jpg' WHERE id=16; -- 牛筋草(禾本科循环)
UPDATE cai_plant SET image_url='/images/17.jpg' WHERE id=17; -- 黄花蒿(蒿类循环)
UPDATE cai_plant SET image_url='/images/17.jpg' WHERE id=18; -- 茵陈蒿(蒿类循环)
UPDATE cai_plant SET image_url='/images/6.jpg'  WHERE id=19; -- 一枝黄花(菊科循环)
UPDATE cai_plant SET image_url='/images/6.jpg'  WHERE id=20; -- 小飞蓬(菊科循环)
UPDATE cai_plant SET image_url='/images/6.jpg'  WHERE id=21; -- 紫菀(菊科循环)
UPDATE cai_plant SET image_url='/images/11.jpg' WHERE id=22; -- 大蓟(菊科循环)
UPDATE cai_plant SET image_url='/images/11.jpg' WHERE id=23; -- 小蓟(菊科循环)
UPDATE cai_plant SET image_url='/images/17.jpg' WHERE id=24; -- 泽兰(菊科循环)
UPDATE cai_plant SET image_url='/images/12.jpg' WHERE id=25; -- 凤仙花

-- 2026-12-03 用户补充 18~28.jpg 精准映射
UPDATE cai_plant SET image_url='/images/26.jpg' WHERE id=15; -- 白茅
UPDATE cai_plant SET image_url='/images/19.jpg' WHERE id=16; -- 牛筋草
UPDATE cai_plant SET image_url='/images/27.jpg' WHERE id=17; -- 黄花蒿
UPDATE cai_plant SET image_url='/images/25.jpg' WHERE id=18; -- 茵陈蒿
UPDATE cai_plant SET image_url='/images/20.jpg' WHERE id=19; -- 一枝黄花
UPDATE cai_plant SET image_url='/images/22.jpg' WHERE id=20; -- 小飞蓬
UPDATE cai_plant SET image_url='/images/24.jpg' WHERE id=21; -- 紫菀
UPDATE cai_plant SET image_url='/images/23.jpg' WHERE id=22; -- 大蓟
UPDATE cai_plant SET image_url='/images/28.jpg' WHERE id=23; -- 小蓟
UPDATE cai_plant SET image_url='/images/21.jpg' WHERE id=24; -- 泽兰
UPDATE cai_plant SET image_url='/images/18.jpg' WHERE id=25; -- 凤仙花
