package com.objet.jewelry.catalog;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import jakarta.persistence.LockModeType;
import java.lang.reflect.Method;
import org.junit.jupiter.api.Test;
import org.springframework.data.jpa.repository.Lock;

class ProductRepositoryLockTest {

    @Test
    void lockByIdIsPessimisticWrite() throws Exception {
        Method method = ProductRepository.class.getMethod("lockById", String.class);
        Lock lock = method.getAnnotation(Lock.class);
        assertNotNull(lock);
        assertEquals(LockModeType.PESSIMISTIC_WRITE, lock.value());
    }

    @Test
    void lockByIdxIsPessimisticWrite() throws Exception {
        Method method = ProductRepository.class.getMethod("lockByIdx", long.class);
        Lock lock = method.getAnnotation(Lock.class);
        assertNotNull(lock);
        assertEquals(LockModeType.PESSIMISTIC_WRITE, lock.value());
    }
}
